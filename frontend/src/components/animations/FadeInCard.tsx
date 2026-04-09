import { motion } from "framer-motion";
import { ReactNode } from "react";

export function FadeInCard({ children }: { children: ReactNode }) {
  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
      {children}
    </motion.div>
  );
}
