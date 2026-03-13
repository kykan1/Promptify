"use client";

import { DOMAIN_LIST } from "@/lib/constants";
import { Select } from "@/components/ui/Select";
import type { Domain } from "@/types";

type DomainSelectorProps = {
  value: Domain;
  onChange: (domain: Domain) => void;
  className?: string;
};

const domainOptions = DOMAIN_LIST.map((d) => ({
  value: d,
  label: d.charAt(0).toUpperCase() + d.slice(1),
}));

export function DomainSelector({ value, onChange, className }: DomainSelectorProps) {
  return (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value as Domain)}
      options={domainOptions}
      className={className}
      aria-label="Select domain"
    />
  );
}
