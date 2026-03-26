import { formatBRL } from "../utils/format";

export default function Money({ value }: { value: number | string }) {
  return <span>{formatBRL(value)}</span>;
}
