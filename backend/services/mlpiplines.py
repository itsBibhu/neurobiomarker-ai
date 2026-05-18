"""
Machine Learning Pipeline for Disease Prediction
=================================================

ML models for neurological disease classification and biomarker importance.
"""

import importlib
import numpy as np
import pandas as pd
from typing import Tuple, List, Dict, Any, Optional
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.metrics import accuracy_score, classification_report, roc_auc_score
import logging

logger = logging.getLogger(__name__)


class DiseasePredictionPipeline:
    """ML pipeline for neurological disease prediction."""
    
    SUPPORTED_DISEASES = ['alzheimers', 'parkinsons', 'als', 'huntingtons']
    
    def __init__(self, model_type: str = 'xgboost'):
        self.model_type = model_type
        self.model = None
        self.scaler = StandardScaler()
        self.feature_names = None
        
    def _get_model(self):
        """Initialize the ML model based on type."""
        if self.model_type == 'xgboost':
            xgb_spec = importlib.util.find_spec('xgboost')
            if xgb_spec is not None:
                xgb = importlib.import_module('xgboost')
                XGBClassifier = getattr(xgb, 'XGBClassifier', None)
                if XGBClassifier is not None:
                    return XGBClassifier(
                        n_estimators=100,
                        max_depth=6,
                        learning_rate=0.1,
                        random_state=42,
                        use_label_encoder=False,
                        eval_metric='mlogloss'
                    )

            logger.warning("XGBoost not available, falling back to RandomForest")
            self.model_type = 'random_forest'
                
        if self.model_type == 'random_forest':
            return RandomForestClassifier(
                n_estimators=100,
                max_depth=10,
                random_state=42,
                n_jobs=-1
            )
            
        if self.model_type == 'svm':
            return SVC(
                kernel='rbf',
                probability=True,
                random_state=42
            )
        
        raise ValueError(f"Unknown model type: {self.model_type}")
    
    def train(
        self, 
        X: pd.DataFrame, 
        y: np.ndarray,
        test_size: float = 0.2
    ) -> Dict[str, Any]:
        """
        Train the disease prediction model.
        
        Args:
            X: Feature matrix (samples x genes)
            y: Target labels (disease types)
            test_size: Fraction for test split
            
        Returns:
            Training metrics and evaluation results
        """
        self.feature_names = list(X.columns)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=42, stratify=y
        )
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        # Train model
        self.model = self._get_model()
        self.model.fit(X_train_scaled, y_train)
        
        # Evaluate
        y_pred = self.model.predict(X_test_scaled)
        y_prob = self.model.predict_proba(X_test_scaled)
        
        accuracy = accuracy_score(y_test, y_pred)
        
        # Cross-validation
        cv_scores = cross_val_score(
            self.model, X_train_scaled, y_train, cv=5, scoring='accuracy'
        )
        
        return {
            'accuracy': accuracy,
            'cv_mean': cv_scores.mean(),
            'cv_std': cv_scores.std(),
            'classification_report': classification_report(y_test, y_pred, output_dict=True)
        }
    
    def predict(self, X: pd.DataFrame) -> Dict[str, Any]:
        """
        Predict disease type for new samples.
        
        Returns:
            Prediction results with probabilities and confidence.
        """
        if self.model is None:
            raise ValueError("Model not trained. Call train() first.")
        
        # Align features
        X_aligned = X.reindex(columns=self.feature_names, fill_value=0)
        X_scaled = self.scaler.transform(X_aligned)
        
        # Get predictions
        predictions = self.model.predict(X_scaled)
        probabilities = self.model.predict_proba(X_scaled)
        
        results = []
        for i, (pred, probs) in enumerate(zip(predictions, probabilities)):
            max_prob = np.max(probs)
            confidence = self._calculate_confidence(probs)
            
            results.append({
                'sample_id': i,
                'predicted_disease': self.SUPPORTED_DISEASES[pred] if isinstance(pred, int) else pred,
                'probability': float(max_prob),
                'confidence': float(confidence),
                'all_probabilities': {
                    disease: float(prob) 
                    for disease, prob in zip(self.SUPPORTED_DISEASES, probs)
                }
            })
        
        return results
    
    def _calculate_confidence(self, probabilities: np.ndarray) -> float:
        """
        Calculate prediction confidence based on probability distribution.
        Higher confidence when one class dominates.
        """
        sorted_probs = np.sort(probabilities)[::-1]
        if len(sorted_probs) < 2:
            return sorted_probs[0]
        
        # Confidence = margin between top two predictions
        margin = sorted_probs[0] - sorted_probs[1]
        base_confidence = sorted_probs[0]
        
        return 0.7 * base_confidence + 0.3 * margin
    
    def get_feature_importance(self, top_n: int = 20) -> List[Dict[str, Any]]:
        """
        Get top important features (genes) from the model.
        """
        if self.model is None:
            raise ValueError("Model not trained.")
        
        if hasattr(self.model, 'feature_importances_'):
            importances = self.model.feature_importances_
        elif hasattr(self.model, 'coef_'):
            importances = np.abs(self.model.coef_).mean(axis=0)
        else:
            return []
        
        # Sort by importance
        importance_df = pd.DataFrame({
            'gene': self.feature_names,
            'importance': importances
        }).sort_values('importance', ascending=False)
        
        return importance_df.head(top_n).to_dict('records')


def compute_shap_values(
    model,
    X: pd.DataFrame,
    feature_names: List[str],
    max_samples: int = 100
) -> List[Dict[str, Any]]:
    """
    Compute SHAP values for model explainability.
    
    Returns list of gene contributions to predictions.
    """
    try:
        shap_spec = importlib.util.find_spec('shap')
        if shap_spec is None:
            raise ImportError('shap package not installed')

        shap = importlib.import_module('shap')
        # Use a subset for efficiency
        X_subset = X.head(max_samples) if len(X) > max_samples else X
        
        # Create explainer
        if hasattr(model, 'feature_importances_'):
            explainer = shap.TreeExplainer(model)
        else:
            explainer = shap.KernelExplainer(model.predict_proba, X_subset)
        
        shap_values = explainer.shap_values(X_subset)
        
        # Handle multi-class output
        if isinstance(shap_values, list):
            shap_values = np.array(shap_values).mean(axis=0)
        
        # Average absolute SHAP values per feature
        mean_shap = np.abs(shap_values).mean(axis=0)
        
        results = []
        for gene, shap_val in zip(feature_names, mean_shap):
            results.append({
                'gene': gene,
                'shapValue': float(shap_val),
                'contribution': 'positive' if shap_val > 0 else 'negative'
            })
        
        return sorted(results, key=lambda x: abs(x['shapValue']), reverse=True)
    
    except Exception as e:
        logger.error(f"SHAP computation failed: {e}")
        return []
