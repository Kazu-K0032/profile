"use client";

import { motion, AnimatePresence } from "framer-motion";
import { portfolioTitleStyles } from "../Header.styles";

interface PortfolioTitleProps {
  isInitialLoad: boolean;
}

/**
 * ポートフォリオタイトル
 */
export default function PortfolioTitle({ isInitialLoad }: PortfolioTitleProps) {
  return (
    <AnimatePresence>
      {isInitialLoad && (
        // 見出しは Header の h1 が担うため、ここは見た目だけにして読み上げから隠す
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className={portfolioTitleStyles.title}
        >
          Kuji&#39;s Portfolio
        </motion.div>
      )}
    </AnimatePresence>
  );
}
