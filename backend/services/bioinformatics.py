"""
Bioinformatics Pipeline Services
================================

Core analysis functions for RNA-seq and microarray data processing.
"""

import pandas as pd
import numpy as np
from scipy import stats
from typing import Tuple, List, Dict, Any
import logging

logger = logging.getLogger(__name__)


class BioinformaticsPipeline:
    """Main bioinformatics analysis pipeline."""
    
    def __init__(self, data: pd.DataFrame, data_type: str = "rnaseq"):
        self.data = data
        self.data_type = data_type
        self.normalized_data = None
        self.deg_results = None
        
    def preprocess(self) -> pd.DataFrame:
        """
        Preprocess expression data:
        - Remove low-expression genes
        - Log2 transform (if counts)
        - Quantile normalization
        """
        df = self.data.copy()
        
        # Remove genes with low expression
        gene_means = df.mean(axis=1)
        df = df[gene_means > 1]
        
        # Log2 transform for RNA-seq counts
        if self.data_type == "rnaseq":
            df = np.log2(df + 1)
        
        # Quantile normalization
        df = self._quantile_normalize(df)
        
        self.normalized_data = df
        return df
    
    def _quantile_normalize(self, df: pd.DataFrame) -> pd.DataFrame:
        """Perform quantile normalization."""
        rank_mean = df.stack().groupby(
            df.rank(method='first').stack().astype(int)
        ).mean()
        
        return df.rank(method='min').stack().astype(int).map(rank_mean).unstack()
    
    def differential_expression(
        self, 
        group1_cols: List[str], 
        group2_cols: List[str],
        fc_threshold: float = 1.0,
        pvalue_threshold: float = 0.05
    ) -> pd.DataFrame:
        """
        Perform differential expression analysis using t-test.
        
        Returns DataFrame with columns:
        - logFC: log2 fold change
        - pValue: raw p-value
        - adjPValue: Benjamini-Hochberg adjusted p-value
        - isSignificant: boolean flag
        """
        if self.normalized_data is None:
            self.preprocess()
        
        df = self.normalized_data
        results = []
        
        for gene in df.index:
            group1_values = df.loc[gene, group1_cols].values
            group2_values = df.loc[gene, group2_cols].values
            
            # Calculate log2 fold change
            log_fc = np.mean(group2_values) - np.mean(group1_values)
            
            # T-test
            t_stat, p_value = stats.ttest_ind(group1_values, group2_values)
            
            results.append({
                'gene': gene,
                'logFC': log_fc,
                'pValue': p_value,
                'mean_group1': np.mean(group1_values),
                'mean_group2': np.mean(group2_values)
            })
        
        results_df = pd.DataFrame(results)
        
        # Benjamini-Hochberg correction
        results_df['adjPValue'] = self._benjamini_hochberg(results_df['pValue'])
        
        # Mark significant genes
        results_df['isSignificant'] = (
            (results_df['adjPValue'] < pvalue_threshold) & 
            (np.abs(results_df['logFC']) > fc_threshold)
        )
        
        self.deg_results = results_df
        return results_df
    
    def _benjamini_hochberg(self, pvalues: pd.Series) -> np.ndarray:
        """Apply Benjamini-Hochberg FDR correction."""
        n = len(pvalues)
        ranked_pvals = pvalues.rank()
        return np.minimum(pvalues * n / ranked_pvals, 1.0).values
    
    def identify_biomarkers(
        self, 
        top_n: int = 20,
        importance_scores: Dict[str, float] = None
    ) -> List[Dict[str, Any]]:
        """
        Identify top biomarker candidates based on:
        - Statistical significance
        - Fold change magnitude
        - ML feature importance (if provided)
        """
        if self.deg_results is None:
            raise ValueError("Run differential_expression first")
        
        df = self.deg_results[self.deg_results['isSignificant']].copy()
        
        # Calculate composite score
        df['fc_score'] = np.abs(df['logFC']) / np.abs(df['logFC']).max()
        df['pval_score'] = -np.log10(df['adjPValue']) / (-np.log10(df['adjPValue'])).max()
        
        if importance_scores:
            df['importance'] = df['gene'].map(importance_scores).fillna(0)
            df['composite_score'] = 0.4 * df['fc_score'] + 0.3 * df['pval_score'] + 0.3 * df['importance']
        else:
            df['composite_score'] = 0.5 * df['fc_score'] + 0.5 * df['pval_score']
        
        # Sort and get top candidates
        top_genes = df.nlargest(top_n, 'composite_score')
        
        biomarkers = []
        for rank, (idx, row) in enumerate(top_genes.iterrows(), 1):
            biomarkers.append({
                'rank': rank,
                'gene': row['gene'],
                'logFC': row['logFC'],
                'pValue': row['pValue'],
                'adjPValue': row['adjPValue'],
                'score': row['composite_score'],
                'confidence': 1 - row['adjPValue']
            })
        
        return biomarkers
    
    def pca_analysis(self, n_components: int = 3) -> Dict[str, Any]:
        """Perform PCA on normalized expression data."""
        from sklearn.decomposition import PCA
        
        if self.normalized_data is None:
            self.preprocess()
        
        pca = PCA(n_components=n_components)
        pca_result = pca.fit_transform(self.normalized_data.T)
        
        return {
            'components': pca_result.tolist(),
            'variance_explained': (pca.explained_variance_ratio_ * 100).tolist(),
            'loadings': pca.components_.tolist()
        }


def run_gsea(gene_list: List[str], gene_sets: str = "GO_Biological_Process_2023") -> List[Dict]:
    """
    Run Gene Set Enrichment Analysis using gseapy.
    
    Args:
        gene_list: List of significant gene symbols
        gene_sets: Gene set database to use
    
    Returns:
        List of enriched pathways with statistics
    """
    try:
        import gseapy as gp
        
        enr = gp.enrichr(
            gene_list=gene_list,
            gene_sets=gene_sets,
            organism='Human',
            cutoff=0.05
        )
        
        results = []
        for _, row in enr.results.iterrows():
            results.append({
                'term': row['Term'],
                'pValue': row['P-value'],
                'adjPValue': row['Adjusted P-value'],
                'overlap': row['Overlap'],
                'genes': row['Genes'].split(';')
            })
        
        return results
    
    except Exception as e:
        logger.error(f"GSEA failed: {e}")
        return []


def build_gene_network(
    expression_data: pd.DataFrame,
    correlation_threshold: float = 0.7
) -> Dict[str, Any]:
    """
    Build gene co-expression network using correlation.
    
    Returns network structure with nodes and edges.
    """
    import networkx as nx
    
    # Calculate correlation matrix
    corr_matrix = expression_data.T.corr()
    
    # Build network
    G = nx.Graph()
    
    genes = list(expression_data.index)
    for gene in genes:
        G.add_node(gene)
    
    # Add edges for high correlations
    for i, gene1 in enumerate(genes):
        for gene2 in genes[i+1:]:
            corr = corr_matrix.loc[gene1, gene2]
            if abs(corr) > correlation_threshold:
                G.add_edge(gene1, gene2, weight=corr)
    
    # Calculate network metrics
    degree_centrality = nx.degree_centrality(G)
    hub_genes = sorted(degree_centrality.items(), key=lambda x: x[1], reverse=True)[:10]
    
    return {
        'nodes': [{'id': n, 'degree': d} for n, d in degree_centrality.items()],
        'edges': [{'source': u, 'target': v, 'weight': d['weight']} for u, v, d in G.edges(data=True)],
        'hub_genes': [g[0] for g in hub_genes]
    }
