import { motion } from "framer-motion";
import { ReactNode } from "react";

export function AnimateOnView({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.35, delay }}
    >
      {children}
    </motion.div>
  );
}