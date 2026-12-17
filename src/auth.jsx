import { useState, useEffect } from "react";
import { supabase } from "./lib/supabase.js";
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
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);

  useEffect(() => {
  async function checkUser() {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      setMessage(error.message);
      return;
    }

    setUser(data.session?.user ?? null);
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

    // Sign out after successfully changing the password
    await supabase.auth.signOut();

   setIsRecoveryMode(false);
setResetMode(false);
setMode("login");
setPassword("");

    // Notify App.jsx that password recovery is complete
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
  setLoading(true);
  setMessage("");

  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) throw error;
  } catch (error) {
    setMessage(error.message || "Google sign-in failed.");
    setLoading(false);
  }
}

  async function handleSubmit(event) {
    event.preventDefault();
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
      setUser(null);
      setMessage("You have signed out.");
      setEmail("");
      setPassword("");
    }

    setLoading(false);
  }


async function handleDeleteAccount(event) {
  event.preventDefault();

  if (!deletePassword) {
    setMessage("Please enter your password.");
    return;
  }

  const confirmed = window.confirm(
    "Are you sure you want to permanently delete your account? This cannot be undone."
  );

  if (!confirmed) return;

  setLoading(true);
  setMessage("");

  try {
    // Verify the user's current password first.
    const { error: signInError } =
      await supabase.auth.signInWithPassword({
        email: user.email,
        password: deletePassword,
      });

    if (signInError) {
      throw new Error("Incorrect password. Account was not deleted.");
    }

    // Call the secure Supabase Edge Function.
    const { data, error } = await supabase.functions.invoke(
      "dynamic-handler",
      {
        method: "POST",
      }
    );

    if (error) throw error;
    if (!data?.success) {
      throw new Error(data?.error || "Account deletion failed.");
    }

    await supabase.auth.signOut();

    setUser(null);
    setProfile(null);
    setDeletePassword("");
    setShowDeleteForm(false);
    setEditMode(false);
    setMessage("Your account has been deleted successfully.");
   } catch (error) {
    setMessage(error.message || "Unable to delete your account.");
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

      <button
        className="auth-primary-button"
        type="submit"
        disabled={loading}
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
        disabled={loading}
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
        setMessage("");
      }}
      disabled={loading}
    >
      Delete Account
    </button>

    {showDeleteForm && (
      <form className="auth-form" onSubmit={handleDeleteAccount}>
        <h3>Confirm Account Deletion</h3>

        <p>
          Deleting your account is permanent. You will lose access to your
          account and profile. Your community questions and answers may
          remain visible anonymously. Your submitted practice solutions
          may also remain anonymously. This action cannot be undone.
        </p>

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

        <button
          className="delete-account-button"
          type="submit"
          disabled={loading}
        >
          {loading ? "Deleting..." : "Confirm Delete Account"}
        </button>

        <button
          className="auth-text-button"
          type="button"
          onClick={() => {
            setShowDeleteForm(false);
            setDeletePassword("");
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