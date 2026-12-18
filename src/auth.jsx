import { useState, useEffect } from "react";
import { supabase } from "./lib/supabase.js";
import { Link } from "react-router-dom";
export default function Auth({
  initialMode = "signup",
  onPasswordRecovery,
  onPasswordRecoveryComplete
}) {
 const [mode, setMode] = useState(initialMode || "signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [newDisplayName, setNewDisplayName] = useState("");
  const [showDeleteForm, setShowDeleteForm] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [googleDeleteReady, setGoogleDeleteReady] = useState(false);
  const [googleDeleteChallengeId, setGoogleDeleteChallengeId] = useState("");
  const hasGoogleIdentity = user?.identities?.some(
  (identity) => identity.provider === "google"
);

const hasEmailIdentity = user?.identities?.some(
  (identity) => identity.provider === "email"
);
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);

 
useEffect(() => {
  function processPendingGoogleDeletion(sessionUser) {
    const pendingDeletion = sessionStorage.getItem(
      "pending_google_account_deletion"
    );

    if (!pendingDeletion || !sessionUser) return;

    try {
      const request = JSON.parse(pendingDeletion);

      if (Date.now() > request.expiresAt) {
        sessionStorage.removeItem("pending_google_account_deletion");
        setMessage(
          "Google verification expired. Please start account deletion again."
        );
      } else if (sessionUser.id !== request.userId) {
        sessionStorage.removeItem("pending_google_account_deletion");
        setGoogleDeleteReady(false);
        setGoogleDeleteChallengeId("");
        setMessage(
          "The selected Google account does not match this account. No account was deleted."
        );
      } else {
        sessionStorage.removeItem("pending_google_account_deletion");
        setGoogleDeleteChallengeId(request.challengeId);
        setGoogleDeleteReady(true);
        setShowDeleteForm(true);
        setMessage(
          "Google verification completed. Review the details and confirm deletion below."
        );
      }
    } catch (error) {
      console.error("Google deletion verification state error:", error);
      sessionStorage.removeItem("pending_google_account_deletion");
      setMessage(
        "Unable to verify the deletion request. Please start again."
      );
    }
  }

  async function checkUser() {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      setMessage(error.message);
      return;
    }

    setUser(data.session?.user ?? null);
    processPendingGoogleDeletion(data.session?.user ?? null);
  }

  checkUser();

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    setUser(session?.user ?? null);

    if (event === "PASSWORD_RECOVERY") {
      setIsRecoveryMode(true);
      setResetMode(false);
      setMessage("Please enter your new password.");
      onPasswordRecovery?.();
    }

    if (event === "SIGNED_OUT") {
      setGoogleDeleteReady(false);
      setGoogleDeleteChallengeId("");
    }

    if (event === "SIGNED_IN" && session?.user) {
      processPendingGoogleDeletion(session.user);

      // Record Google signup consent independently of account deletion.
      setTimeout(async () => {
        try {
          const pendingConsent = sessionStorage.getItem(
            "pending_google_consent"
          );

          if (!pendingConsent) return;

          const consent = JSON.parse(pendingConsent);

          if (Date.now() > consent.expires_at) {
            sessionStorage.removeItem("pending_google_consent");
            return;
          }

          const { data: existingConsent, error: checkError } =
            await supabase
              .from("user_consents")
              .select("id")
              .eq("user_id", session.user.id)
              .eq("consent_version", consent.consent_version)
              .maybeSingle();

          if (checkError) throw checkError;

          if (!existingConsent) {
            const { error } = await supabase
              .from("user_consents")
              .insert({
                user_id: session.user.id,
                consent_version: consent.consent_version,
                accepted_at: consent.consent_accepted_at,
              });

            if (error) throw error;
          }

          sessionStorage.removeItem("pending_google_consent");
        } catch (error) {
          console.error("Google consent recording failed:", error);
        }
      });
    }
  });

  return () => {
    subscription.unsubscribe();
  };
}, []);


async function handlePasswordReset(event) {
  event.preventDefault();
  setLoading(true);
  setMessage("");

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
  redirectTo: window.location.origin,
  });

    if (error) throw error;

    setMessage("Password reset email sent. Please check your inbox.");
  } catch (error) {
    setMessage(error.message || "Unable to send reset email.");
  } finally {
    setLoading(false);
  }
}
  

async function handleUpdatePassword(event) {
  event.preventDefault();
  setLoading(true);
  setMessage("");

  try {
    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) throw error;

    // Clear the local session after the password is changed.
    await supabase.auth.signOut({ scope: "local" });

    setIsRecoveryMode(false);
    setResetMode(false);
    setMode("login");
    setPassword("");

    onPasswordRecoveryComplete?.();

    setMessage(
      "Your password has been updated successfully. Please sign in with your new password."
    );
  } catch (error) {
    setMessage(error.message || "Unable to update password.");
  } finally {
    setLoading(false);
  }
}

 async function handleGoogleSignIn() {
  if (mode === "signup" && !consentAccepted) {
    setMessage("Please accept the Terms, Privacy Policy and Community Guidelines to continue.");
    return;
  }

  setLoading(true);
  setMessage("");

  try {
    if (mode === "signup") {
     sessionStorage.setItem(
  "pending_google_consent",
  JSON.stringify({
    consent_version: "1.0",
    consent_accepted_at: new Date().toISOString(),
    expires_at: Date.now() + 10 * 60 * 1000,
  })
);
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) throw error;
  } catch (error) {
    sessionStorage.removeItem("pending_google_consent");
    setMessage(error.message || "Google sign-in failed.");
    setLoading(false);
  }
}



 async function handleSubmit(event) {
  event.preventDefault();

  if (mode === "signup" && !consentAccepted) {
    setMessage("Please accept the Terms, Privacy Policy and Community Guidelines to continue.");
    return;
  }

  setLoading(true);
    setMessage("");

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
         options: {
         data: {
         display_name: displayName,
         consent_accepted: true,
         consent_accepted_at: new Date().toISOString(),
         consent_version: "1.0",
         },
         },
         
        });

        if (error) throw error;

        if (data.session) {
          setUser(data.user);
          setMessage("Account created successfully!");
        } else {
          setMessage(
            "Account request submitted. Check your email to confirm your account."
          );
        }
      } else {
        const { data, error } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (error) throw error;

        setUser(data.user);
        setMessage("You are signed in successfully!");
      }
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
    } else {
      sessionStorage.removeItem("pending_google_account_deletion");
      setGoogleDeleteReady(false);
      setGoogleDeleteChallengeId("");
      setUser(null);
      setMessage("You have signed out.");
      setEmail("");
      setPassword("");
    }

    setLoading(false);
  }


async function completeAccountDeletion(challengeId) {
  const { data, error } = await supabase.functions.invoke(
    "dynamic-handler",
    {
      body: { challengeId },
    }
  );

  if (error) throw error;

  if (data?.success !== true) {
    throw new Error(data?.error || "Account deletion failed.");
  }

  await supabase.auth.signOut({ scope: "local" });

  setUser(null);
  setProfile(null);
  setDeletePassword("");
  setShowDeleteForm(false);
  setEditMode(false);
  setGoogleDeleteReady(false);
  setGoogleDeleteChallengeId("");
  setMessage("Your account has been deleted successfully.");
}

async function handleDeleteAccount(event) {
  event.preventDefault();

  if (!user?.id || !user?.email) {
    setMessage("Unable to verify your account. Please sign in again.");
    return;
  }

  if (hasEmailIdentity && !deletePassword) {
    setMessage("Please enter your password.");
    return;
  }

  if (!hasEmailIdentity && !hasGoogleIdentity) {
    setMessage("Unable to verify your account. Please sign in again.");
    return;
  }

  const isGoogleOnly = !hasEmailIdentity && hasGoogleIdentity;

  const confirmed = window.confirm(
    isGoogleOnly
      ? "You will be redirected to Google to verify your account. Continue?"
      : "Are you sure you want to permanently delete your account? This cannot be undone."
  );

  if (!confirmed) return;

  setLoading(true);
  setMessage("");

  try {
    // Create a server-side, short-lived challenge tied to this current session.
    const { data: challengeId, error: challengeError } =
      await supabase.rpc("begin_account_deletion");

    if (challengeError) throw challengeError;

    if (!challengeId || typeof challengeId !== "string") {
      throw new Error("Unable to start secure account verification. Please try again.");
    }

    if (hasEmailIdentity) {
      // Email/password accounts must prove control of their password again.
      const { data: authData, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: user.email,
          password: deletePassword,
        });

      if (signInError) {
        throw new Error("Incorrect password. Account was not deleted.");
      }

      if (authData.user?.id !== user.id) {
        throw new Error(
          "Account verification failed. Please sign in again."
        );
      }

      // The server checks that this is a new session created after the challenge.
      await completeAccountDeletion(challengeId);
      return;
    }

    // Google-only accounts complete a separate OAuth round-trip.
    // The returned user must match the original account. A final confirmation
    // is required after the redirect before the deletion endpoint is called.
    sessionStorage.setItem(
      "pending_google_account_deletion",
      JSON.stringify({
        challengeId,
        userId: user.id,
        expiresAt: Date.now() + 5 * 60 * 1000,
      })
    );

    const { error: googleError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
        queryParams: {
          prompt: "select_account",
        },
      },
    });

    if (googleError) {
      sessionStorage.removeItem("pending_google_account_deletion");
      throw googleError;
    }
  } catch (error) {
    sessionStorage.removeItem("pending_google_account_deletion");
    setMessage(error.message || "Unable to verify or delete your account.");
  } finally {
    setLoading(false);
  }
}

async function handleConfirmGoogleDeletion(event) {
  event.preventDefault();

  if (!googleDeleteReady || !googleDeleteChallengeId || !user?.id) {
    setMessage("Google verification is missing or expired. Please start again.");
    return;
  }

  const confirmed = window.confirm(
    "This will permanently delete your account. This action cannot be undone. Continue?"
  );

  if (!confirmed) return;

  setLoading(true);
  setMessage("");

  try {
    await completeAccountDeletion(googleDeleteChallengeId);
  } catch (error) {
    setMessage(error.message || "Unable to delete your account.");
    setGoogleDeleteReady(false);
    setGoogleDeleteChallengeId("");
  } finally {
    setLoading(false);
  }
}


async function handleProfileUpdate(event) {
  event.preventDefault();

  if (!newDisplayName.trim()) {
    setMessage("Please enter your name.");
    return;
  }

  setLoading(true);
  setMessage("");

  const { data, error } = await supabase
    .from("profiles")
    .update({
      display_name: newDisplayName.trim(),
    })
    .eq("id", user.id)
    .select()
    .single();

  if (error) {
    setMessage(error.message);
  } else {
    setProfile(data);
    setEditMode(false);
    setMessage("Profile updated successfully!");
  }

  setLoading(false);
}
  useEffect(() => {
  async function fetchProfile() {
    if (!user) {
      setProfile(null);
      return;
    }

    setProfileLoading(true);
    const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, created_at")
    .eq("id", user.id)
    .maybeSingle();

    if (error) {
      console.error("Profile fetch error:", error.message);
      setProfile(null);
    } else {
      setProfile(data);
    }

    setProfileLoading(false);
  }

  fetchProfile();
}, [user]);

  
return (
  <div className="auth-container auth-minimal">
    <h2 className="auth-main-title">
      {user
        ? "Your Account"
        : resetMode
          ? "Reset Password"
          : mode === "signup"
            ? "Create Account"
            : "Welcome Back"}
    </h2>

  
{isRecoveryMode ? (
  <form className="auth-form" onSubmit={handleUpdatePassword}>
    <p className="auth-subtitle">
      Create a New Password.
    </p>

    <div className="auth-field">
      <input
        id="new-password"
        type="password"
        placeholder="New password"
        autoComplete="new-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        minLength={6}
        required
      />
    </div>

    <button
      className="auth-primary-button"
      type="submit"
      disabled={loading}
    >
      {loading ? "Please wait..." : "Update Password"}
    </button>
  </form>
) : !user ? (
  resetMode ? (
    <form className="auth-form" onSubmit={handlePasswordReset}>
      <p className="auth-subtitle">
        Enter your registered email to receive a password reset link.
      </p>

      <div className="auth-field">
        <input
          id="reset-email"
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <button
        className="auth-primary-button"
        type="submit"
        disabled={loading}
      >
        {loading ? "Please wait..." : "Send Reset Email"}
      </button>

      <button
        className="auth-text-button"
        type="button"
        onClick={() => {
          setResetMode(false);
          setMessage("");
        }}
      >
        Back to Sign In
      </button>
    </form>
  ) : (
    <form className="auth-form" onSubmit={handleSubmit}>
      <p className="auth-subtitle">
        {mode === "signup"
          ? "Join Instant Percentage and start learning."
          : "Sign in to continue your learning."}
      </p>

      {mode === "signup" && (
        <div className="auth-field">
          <input
            id="student-name"
            type="text"
            placeholder="Your name"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            required
          />
        </div>
      )}

      <div className="auth-field">
        <input
          id="student-email"
          type="email"
          placeholder="Email address"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      <div className="auth-field">
        <input
          id="student-password"
          type="password"
          placeholder="Password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={6}
          required
        />
      </div>

           {mode === "signup" && (
        <div className="auth-consent">
          <label>
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(event) =>
                setConsentAccepted(event.target.checked)
              }
            />

            <span>
              I have read and agree to the{" "}
              <Link to="/terms-and-conditions">
                Terms & Conditions
              </Link>
              ,{" "}
              <Link to="/privacy-policy">
                Privacy Policy
              </Link>
              {" "}and{" "}
              <Link to="/community-guidelines">
                Community Guidelines
              </Link>
              . I consent to the collection and processing of my
              personal data as explained in the Privacy Policy.
            </span>
          </label>
        </div>
      )}

      <button
        className="auth-primary-button"
        type="submit"
        disabled={loading || (mode === "signup" && !consentAccepted)}
      >
        {loading
          ? "Please wait..."
          : mode === "signup"
            ? "Create Account"
            : "Sign In"}
      </button>

      <div className="auth-divider">
        <span>or</span>
      </div>

     <button
  className="auth-google-button"
  type="button"
  onClick={handleGoogleSignIn}
  disabled={loading || (mode === "signup" && !consentAccepted)}
>
  Continue with Google
</button>

      {mode === "login" && (
        <button
          className="auth-text-button auth-forgot-button"
          type="button"
          onClick={() => {
            setResetMode(true);
            setMessage("");
          }}
        >
          Forgot Password?
        </button>
      )}

      <p className="auth-switch-text">
        {mode === "signup"
          ? "Already have an account?"
          : "Don't have an account?"}
        {" "}
        <button
          className="auth-toggle-button"
          type="button"
         onClick={() => {
  setMode(mode === "signup" ? "login" : "signup");
  setMessage("");
  setDisplayName("");
  setConsentAccepted(false);
}}
        >
          {mode === "signup" ? "Sign In" : "Sign Up"}
        </button>
      </p>
    </form>
  )
) : (
  <div className="auth-account-area">
    <p>Signed in as: {user.email}</p>

    {profileLoading ? (
      <p>Loading profile...</p>
    ) : (
      <>
        {editMode ? (
          <form className="auth-form" onSubmit={handleProfileUpdate}>
            <div className="auth-field">
              <input
                id="new-display-name"
                type="text"
                placeholder="Update your name"
                value={newDisplayName}
                onChange={(event) => setNewDisplayName(event.target.value)}
                required
              />
            </div>

            <button
              className="auth-primary-button"
              type="submit"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>

            <button
              className="auth-text-button"
              type="button"
              onClick={() => {
                setEditMode(false);
                setMessage("");
              }}
            >
              Cancel
            </button>
          </form>
        ) : (
          <>
            <p>
              <strong>Student Name:</strong>{" "}
              {profile?.display_name || "Name not added yet"}
            </p>

            <button
              className="auth-text-button"
              type="button"
              onClick={() => {
                setNewDisplayName(profile?.display_name || "");
                setEditMode(true);
                setMessage("");
              }}
            >
              Edit Profile
            </button>
          </>
        )}

        <p>
          <strong>Email:</strong> {user.email}
        </p>

        <p>
          <strong>Account Created:</strong>{" "}
          {profile?.created_at
            ? new Date(profile.created_at).toLocaleDateString()
            : "Not available"}
        </p>
      </>
    )}

    <button
      className="auth-primary-button"
      onClick={handleLogout}
      disabled={loading}
    >
      {loading ? "Please wait..." : "Sign Out"}
    </button>

    <button
      type="button"
      className="delete-account-button"
      onClick={() => {
        setShowDeleteForm(true);
        setDeletePassword("");
        setGoogleDeleteReady(false);
        setGoogleDeleteChallengeId("");
        sessionStorage.removeItem("pending_google_account_deletion");
        setMessage("");
      }}
      disabled={loading}
    >
      Delete Account
    </button>

    {showDeleteForm && (
      <form
        className="auth-form"
        onSubmit={
          !hasEmailIdentity && googleDeleteReady
            ? handleConfirmGoogleDeletion
            : handleDeleteAccount
        }
      >
        <h3>Confirm Account Deletion</h3>

        <p>
          Deleting your account is permanent. You will lose access to your
          account and profile. Your community questions and answers may
          remain visible anonymously. Your submitted practice solutions
          may also remain anonymously. This action cannot be undone.
        </p>

       {hasEmailIdentity && (
  <div className="auth-field">
    <input
      id="delete-password"
      type="password"
      placeholder="Current password"
      value={deletePassword}
      onChange={(event) => setDeletePassword(event.target.value)}
      required
      autoComplete="current-password"
    />
  </div>
)}

{!hasEmailIdentity && hasGoogleIdentity && (
  <p>
    {googleDeleteReady
      ? "Google account verification is complete. Click below and confirm once more to permanently delete your account."
      : "You will be redirected to Google to select and verify the account. You must confirm deletion again after returning."}
  </p>
)}

        <button
          className="delete-account-button"
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Please wait..."
            : !hasEmailIdentity && googleDeleteReady
              ? "Confirm Permanent Deletion"
              : !hasEmailIdentity
                ? "Continue with Google Verification"
                : "Confirm Delete Account"}
        </button>

        <button
          className="auth-text-button"
          type="button"
          onClick={() => {
            sessionStorage.removeItem("pending_google_account_deletion");
            setShowDeleteForm(false);
            setDeletePassword("");
            setGoogleDeleteReady(false);
            setGoogleDeleteChallengeId("");
            setMessage("");
          }}
          disabled={loading}
        >
          Cancel
        </button>
      </form>
    )}
  </div>
)}

{message && (
  <p className="auth-message" role="status">
    {message}
  </p>
)}

  </div>
);
};