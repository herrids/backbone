"use client";
import { ArrowUpRight, Check, Heart, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Price } from "@/components/shop/price";
import { cn } from "@/lib/utils";

export type MembershipPlan = {
  id: string;
  name: string;
  description: string;
  annualFee: number;
  benefits: string[];
  featured?: boolean;
  badge?: string;
};
export function MembershipCard({
  plan,
  onSelect,
  className,
}: {
  plan: MembershipPlan;
  onSelect?: (plan: MembershipPlan) => void;
  className?: string;
}) {
  return (
    <Card
      className={cn("membership-card", plan.featured && "featured", className)}
    >
      <CardContent>
        <div className="membership-top">
          {plan.featured ? (
            <Sprout size={28} strokeWidth={1.3} />
          ) : (
            <Heart size={28} strokeWidth={1.3} />
          )}
          {plan.badge && <Badge variant="outline">{plan.badge}</Badge>}
        </div>
        <h3>{plan.name}</h3>
        <p className="membership-description">{plan.description}</p>
        {plan.annualFee > 0 ? (
          <Price amount={plan.annualFee} suffix="Jahr" />
        ) : (
          <p>Beitrag wird noch bekanntgegeben.</p>
        )}
        <ul>
          {plan.benefits.map((benefit) => (
            <li key={benefit}>
              <Check size={16} />
              {benefit}
            </li>
          ))}
        </ul>
        <Button
          variant={plan.featured ? "secondary" : "outline"}
          className="membership-action"
          onClick={() => onSelect?.(plan)}
          disabled={!onSelect}
        >
          Mitglied werden
          <ArrowUpRight size={16} />
        </Button>
      </CardContent>
    </Card>
  );
}
