import * as LucideIcons from "lucide-react";
import type { LucideIcon } from "lucide-react"; // <--- AQUI A MUDANÇA (import type)

interface CategoryIconProps {
  iconName: string | null | undefined;
  tipo?: "RECEITA" | "DESPESA";
  className?: string;
}

export function CategoryIcon({
  iconName,
  tipo,
  className = "",
}: CategoryIconProps) {
  // 1. Define o ícone padrão se vier nulo
  const finalIconName = iconName || "circle-dollar-sign";

  // 2. Converte kebab-case para PascalCase
  const libName = finalIconName
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");

  // 3. Tipagem segura usando o tipo importado corretamente
  const iconsMap = LucideIcons as unknown as Record<string, LucideIcon>;

  // 4. Busca o componente ou usa o HelpCircle como fallback
  const IconComponent = iconsMap[libName] || LucideIcons.HelpCircle;

  // 5. Define a cor padrão
  const defaultColor =
    tipo === "RECEITA" ? "text-emerald-500" : "text-rose-500";
  const finalClass = className || defaultColor;

  return <IconComponent size={20} className={finalClass} />;
}
