import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "./lib/supabase.js";

function AdminDashboardLink() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setIsAdmin(false);
        return;
      }

      const { data, error } = await supabase.rpc("is_admin");

      setIsAdmin(!error && data === true);
    }

    checkAdmin();

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange(() => {
        checkAdmin();
      });

    return () => subscription.unsubscribe();
  }, []);

  if (!isAdmin) return null;

  return (
    <Link to="/admin" className="admin-dashboard-link">
      Admin Dashboard
    </Link>
  );
}

export default AdminDashboardLink;