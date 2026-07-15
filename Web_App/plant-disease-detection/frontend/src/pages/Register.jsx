import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { FiUser, FiMail, FiLock, FiLoader } from "react-icons/fi";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext.jsx";
import Card from "../components/Card.jsx";
import Logo from "../components/Logo.jsx";

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch("password");

  const onSubmit = async ({ full_name, email, password }) => {
    setIsSubmitting(true);
    try {
      const user = await registerUser({ full_name, email, password });
      toast.success(`Welcome to LeafCheck, ${user.full_name.split(" ")[0]}!`);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const message = err.response?.data?.detail || "Registration failed. Please try again.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-6 py-16">
      <div className="mb-8 flex flex-col items-center text-center">
        <Logo className="h-10 w-10 text-canopy-700" />
        <h1 className="mt-4 font-display text-2xl font-semibold text-canopy-900">Create your account</h1>
        <p className="mt-1 text-sm text-canopy-900/60">Start diagnosing plant leaves in seconds.</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="full_name" className="mb-1.5 block text-sm font-medium text-canopy-900">
              Full name
            </label>
            <div className="relative">
              <FiUser className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-canopy-400" />
              <input
                id="full_name"
                type="text"
                placeholder="Jane Farmer"
                className="input-field pl-10"
                {...register("full_name", {
                  required: "Full name is required",
                  minLength: { value: 2, message: "Name is too short" },
                })}
              />
            </div>
            {errors.full_name && <p className="mt-1 text-xs text-red-600">{errors.full_name.message}</p>}
          </div>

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
                {...register("email", {
                  required: "Email is required",
                  pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email address" },
                })}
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
                placeholder="At least 6 characters"
                className="input-field pl-10"
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 6, message: "Password must be at least 6 characters" },
                })}
              />
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
          </div>

          <div>
            <label htmlFor="confirm_password" className="mb-1.5 block text-sm font-medium text-canopy-900">
              Confirm password
            </label>
            <div className="relative">
              <FiLock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-canopy-400" />
              <input
                id="confirm_password"
                type="password"
                placeholder="Re-enter your password"
                className="input-field pl-10"
                {...register("confirm_password", {
                  required: "Please confirm your password",
                  validate: (value) => value === password || "Passwords do not match",
                })}
              />
            </div>
            {errors.confirm_password && (
              <p className="mt-1 text-xs text-red-600">{errors.confirm_password.message}</p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting ? (
              <>
                <FiLoader className="h-4 w-4 animate-spin" /> Creating account...
              </>
            ) : (
              "Create account"
            )}
          </button>
        </form>
      </Card>

      <p className="mt-6 text-center text-sm text-canopy-900/60">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-canopy-700 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
