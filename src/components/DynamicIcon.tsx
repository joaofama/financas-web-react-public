import React from "react";
// Importamos o componente base para o fallback e o objeto com todos os ícones
import { Tag, type LucideProps } from "lucide-react";
import * as LucideIcons from "lucide-react";

// Tipagem correta para um componente Lucide
type LucideIcon = React.ForwardRefExoticComponent<
  Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>
>;

interface DynamicIconProps {
  iconName: string | null | undefined;
  size?: number;
  className?: string;
}

export const DynamicIcon = ({
  iconName,
  size = 18,
  className,
}: DynamicIconProps) => {
  // Se não houver nome, retorna o padrão
  if (!iconName) return <Tag size={size} className={className} />;

  // 1. Converte kebab-case (shopping-cart) para PascalCase (ShoppingCart)
  const formattedName = iconName
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join("");

  // 2. Mapeamento seguro: tratamos o módulo como um Record de ícones
  const icons = LucideIcons as unknown as Record<string, LucideIcon>;

  // 3. Tenta encontrar o ícone pelo nome formatado ou original
  const IconComponent = icons[formattedName] || icons[iconName] || Tag;

  return <IconComponent size={size} className={className} />;
};
