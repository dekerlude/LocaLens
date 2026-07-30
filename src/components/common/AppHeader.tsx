"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Home, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { name: "Home", href: "/app", icon: Home },
  { name: "Profile", href: "/app/profile", icon: User },
];

export function AppHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (href: string) => pathname === href;

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="sticky top-0 z-40 w-full"
        role="banner"
        aria-label="Application navigation"
      >
        {/* Glassmorphic background */}
        <motion.div
          className="absolute inset-0 border-b border-border"
          animate={{
            backgroundColor: scrolled
              ? "rgba(250, 248, 243, 0.95)"
              : "rgba(250, 248, 243, 0.9)",
            backdropFilter: scrolled ? "blur(12px)" : "blur(8px)",
          }}
          transition={{ duration: 0.3 }}
          style={{
            background: scrolled
              ? "rgba(250, 248, 243, 0.95)"
              : "rgba(250, 248, 243, 0.9)",
            backdropFilter: scrolled ? "blur(12px)" : "blur(8px)",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                className="flex items-center gap-2 group"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                  <span className="text-text-primary font-bold text-lg">L</span>
                </div>
                <span className="text-lg font-semibold text-text-primary hidden sm:inline bg-gradient-to-r from-primary to-primary-hover bg-clip-text text-transparent">
                  LocalLens
                </span>
              </motion.div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);

                return (
                  <Link key={item.href} href={item.href}>
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ type: "spring", stiffness: 400, damping: 20 }}
                      className="relative px-4 py-2 rounded-md text-sm font-medium transition-all duration-base"
                    >
                      {/* Active indicator background */}
                      {active && (
                        <motion.div
                          layoutId="activeIndicator"
                          className="absolute inset-0 bg-primary/10 rounded-md"
                          transition={{
                            type: "spring",
                            stiffness: 300,
                            damping: 30,
                          }}
                        />
                      )}

                      {/* Hover background */}
                      <motion.div
                        className="absolute inset-0 bg-white/0 hover:bg-white/5 dark:hover:bg-white/10 rounded-md"
                        transition={{ duration: 0.2 }}
                      />

                      {/* Content */}
                      <span className="relative flex items-center gap-2 text-text-primary">
                        <motion.div
                          animate={active ? { scale: 1.1 } : { scale: 1 }}
                          transition={{ duration: 0.3 }}
                        >
                          <Icon className="w-4 h-4" />
                        </motion.div>
                        {item.name}
                        {active && (
                          <motion.div
                            className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                            layoutId="activeUnderline"
                            transition={{
                              type: "spring",
                              stiffness: 300,
                              damping: 30,
                            }}
                          />
                        )}
                      </span>
                    </motion.button>
                  </Link>
                );
              })}
            </nav>

            {/* Mobile menu button */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-md hover:bg-primary/10 transition-colors"
            >
              <AnimatePresence mode="wait">
                {mobileMenuOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <X className="w-5 h-5 text-text-primary" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Menu className="w-5 h-5 text-text-primary" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          {/* Mobile Navigation */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="md:hidden overflow-hidden border-t border-border/30"
              >
                <nav className="flex flex-col gap-1 py-4">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);

                    return (
                      <Link key={item.href} href={item.href}>
                        <motion.button
                          onClick={() => setMobileMenuOpen(false)}
                          whileHover={{ x: 4 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full text-left px-4 py-2.5 rounded-md flex items-center gap-3 transition-colors"
                        >
                          {/* Active background */}
                          {active && (
                            <motion.div
                              layoutId="mobileActiveIndicator"
                              className="absolute inset-0 bg-primary/10 rounded-md -z-10"
                              transition={{
                                type: "spring",
                                stiffness: 300,
                                damping: 30,
                              }}
                            />
                          )}

                          <Icon className="w-4 h-4 text-text-primary" />
                          <span className="text-sm font-medium text-text-primary">
                            {item.name}
                          </span>
                          {active && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              exit={{ scale: 0 }}
                              className="ml-auto w-2 h-2 rounded-full bg-primary"
                            />
                          )}
                        </motion.button>
                      </Link>
                    );
                  })}
                </nav>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.header>
    </>
  );
}
