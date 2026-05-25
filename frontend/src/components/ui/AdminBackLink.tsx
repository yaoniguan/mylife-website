import { Link } from "react-router-dom";

type AdminBackLinkProps = {
  to?: string;
  label?: string;
};

export function AdminBackLink({ to = "/admin", label = "返回仪表盘" }: AdminBackLinkProps) {
  return (
    <Link className="admin-back-link" to={to}>
      ← {label}
    </Link>
  );
}
