export const formatDecimalText = (
  value: string | null | undefined,
): string => {
  if (!value) return "";
  const [integer = "0", fraction] = value.split(".");
  const trimmed = fraction?.replace(/0+$/, "");
  return trimmed ? `${integer}.${trimmed}` : integer;
};
