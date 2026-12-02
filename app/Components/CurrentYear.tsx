"use client";

import { useEffect, useState } from "react";

const CurrentYear = () => {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  if (!year) return <>2026</>;

  return <>{year}</>;
};

export default CurrentYear;