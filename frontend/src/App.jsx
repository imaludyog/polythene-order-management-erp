import { useState, useContext, useEffect } from "react";
import { AuthContext } from "./AuthProvider";
import Calculator from "./Calculator";
import Dashboard from "./components/Dashboard";
import Materials from "./Materials";
import Transactions from "./Transactions";
import Customers from "./Customers";
import Orders from "./Orders";
import Login from "./Login";
import Register from "./Register";

export default function App() {
  const { user, logout } = useContext(AuthContext);
  const [page, setPage] = useState("calculator");

  // Add this useEffect to handle hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && pages[hash]) {
        setPage(hash);
      }
    };

    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);
    
    // Check initial hash
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navButtonClass = (active) =>
    `px-3 py-2 rounded ${active ? "bg-sky-600 text-white" : "text-sky-600"}`;

  const pages = {
    calculator: <Calculator setPage={setPage} />,
    dashboard: user?.role === "admin" && <Dashboard />,
    materials: user?.role === "admin" && <Materials />,
    customers: user?.role === "admin" && <Customers />,
    transactions: user?.role === "admin" && <Transactions />,
    orders: user && <Orders />,
    login: <Login onSuccess={() => setPage("calculator")} />,
    register: <Register onSuccess={() => setPage("calculator")} />,
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <nav className="p-4 bg-white shadow flex gap-4 items-center">
        <button onClick={() => setPage("calculator")} className={navButtonClass(page === "calculator")}>
          Calculator
        </button>

        {user && (
          <>
            <button onClick={() => setPage("orders")} className={navButtonClass(page === "orders")}>
              Orders
            </button>
            
            {user?.role === "admin" && (
              <>
                <button onClick={() => setPage("dashboard")} className={navButtonClass(page === "dashboard")}>
                  Dashboard
                </button>
                <button onClick={() => setPage("materials")} className={navButtonClass(page === "materials")}>
                  Materials
                </button>
                <button onClick={() => setPage("customers")} className={navButtonClass(page === "customers")}>
                  Customers
                </button>
                <button onClick={() => setPage("transactions")} className={navButtonClass(page === "transactions")}>
                  Transactions
                </button>
              </>
            )}
          </>
        )}

        <div className="ml-auto flex items-center gap-3">
          {!user ? (
            <>
              <button onClick={() => setPage("login")} className="text-sky-600 hover:underline">
                Login
              </button>
              <button onClick={() => setPage("register")} className="text-sky-600 hover:underline">
                Register
              </button>
            </>
          ) : (
            <>
              <span className="text-gray-700">Hi, {user.name} ({user.role})</span>
              <button
                onClick={() => {
                  logout();
                  setPage("calculator");
                }}
                className="text-sky-600 hover:underline"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </nav>

      <main className="p-4">
        {pages[page] || <p className="text-red-500">Page not found or access denied.</p>}
      </main>
    </div>
  );
}