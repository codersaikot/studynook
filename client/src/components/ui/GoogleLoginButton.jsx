import { GoogleLogin } from "@react-oauth/google";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const GoogleLoginButton = () => {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  if (!clientId) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 dark:border-gray-700 p-3 text-center text-xs text-gray-400">
        Google login requires VITE_GOOGLE_CLIENT_ID to be configured.
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={async (credentialResponse) => {
          try {
            await loginWithGoogle(credentialResponse.credential);
            navigate("/dashboard");
          } catch (err) {
            toast.error(err.message || "Google login failed");
          }
        }}
        onError={() => toast.error("Google login failed")}
        theme="outline"
        shape="pill"
        width="320"
      />
    </div>
  );
};

export default GoogleLoginButton;
