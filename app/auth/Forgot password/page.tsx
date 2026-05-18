'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Dna, Mail, ArrowRight, Sparkles, ArrowLeft, Check } from 'lucide-react'
import { Button } from '@/components/UI/button'
import { Input } from '@/components/UI/input'
import { Label } from '@/components/UI/label'
import { DNAHelix } from '@/components/UI/scientific-loader'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsLoading(false)
    setIsSubmitted(true)
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center p-8">
      {/* Background */}
      <div className="neural-grid absolute inset-0 opacity-20" />
      <div className="absolute left-10 top-10 opacity-10">
        <DNAHelix className="h-60 w-30" />
      </div>
      <div className="absolute bottom-10 right-10 opacity-10">
        <DNAHelix className="h-60 w-30" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Logo */}
        <div className="mb-8 flex items-center justify-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent glow-cyan">
            <Dna className="h-7 w-7 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">NeuroBioMarker AI</h1>
            <p className="flex items-center gap-1 text-sm text-primary">
              <Sparkles className="h-3 w-3" />
              Biomarker Discovery Platform
            </p>
          </div>
        </div>

        <div className="glass rounded-2xl p-8">
          {!isSubmitted ? (
            <>
              <div className="mb-6 text-center">
                <h2 className="text-2xl font-bold text-foreground">Forgot password?</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  No worries, we&apos;ll send you reset instructions.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="researcher@institution.edu"
                      value={email}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                      className="bg-secondary/50 pl-10"
                      required
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="h-5 w-5 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground"
                    />
                  ) : (
                    <>
                      Reset Password
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/20">
                <Check className="h-8 w-8 text-success" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Check your email</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                We&apos;ve sent a password reset link to
              </p>
              <p className="mt-1 font-medium text-primary">{email}</p>
              <Button
                variant="outline"
                className="mt-6 w-full"
                onClick={() => setIsSubmitted(false)}
              >
                Didn&apos;t receive the email? Click to resend
              </Button>
            </motion.div>
          )}

          <Link
            href="/auth/login"
            className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to login
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
