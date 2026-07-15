import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { FiMail, FiLock, FiLoader } from "react-icons/fi";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext.jsx";
import Card from "../components/Card.jsx";
import Logo from "../components/Logo.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const onSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      const user = await login(formData);
      toast.success(`Welcome back, ${user.full_name.split(" ")[0]}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const message = err.response?.data?.detail || "Login failed. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-6 py-16">
      <div className="mb-8 flex flex-col items-center text-center">
        <Logo className="h-10 w-10 text-canopy-700" />
        <h1 className="mt-4 font-display text-2xl font-semibold text-canopy-900">Welcome back</h1>
        <p className="mt-1 text-sm text-canopy-900/60">Log in to diagnose a leaf or view your history.</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-canopy-900">
              Email
            </label>
            <div className="relative">
              <FiMail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-canopy-400" />
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                className="input-field pl-10"
                {...register("email", { required: "Email is required" })}
              />
            </div>
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-canopy-900">
              Password
            </label>
            <div className="relative">
              <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-canopy-400" />
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                className="input-field pl-10"
                {...register("password", { required: "Password is required" })}
              />
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting ? (
              <>
                <FiLoader className="h-4 w-4 animate-spin" /> Logging in...
              </>
            ) : (
              "Log in"
            )}
          </button>
        </form>
      </Card>

      <p className="mt-6 text-center text-sm text-canopy-900/60">
        Don't have an account?{" "}
        <Link to="/register" className="font-semibold text-canopy-700 hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}
