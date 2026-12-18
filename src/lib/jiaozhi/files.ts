export function jiaozhiFile(name: string) {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return `${base}/jiaozhi/${name}`;
}
