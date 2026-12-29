export function BrandMark({
  className = "h-9 w-9",
  light = false,
}: {
  className?: string;
  light?: boolean;
}) {
  const stroke = light ? "#D8C9AE" : "#213A36";
  const accent = light ? "#65A89B" : "#567C72";
  const bg = light ? "rgba(255,255,255,0.06)" : "#FFFFFF";
  const border = light ? "rgba(216,201,174,0.35)" : "#D8C9AE";

  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="1.5"
        width="41"
        height="41"
        rx="11"
        fill={bg}
        stroke={border}
        strokeWidth="1.25"
      />
      <path
        d="M22 10.5C17.2 10.5 14 13.7 14 17.8C14 21.1 15.1 23.6 15.9 27.6C16.5 30.6 17.6 33.5 19.3 33.5C20.8 33.5 21 29.2 22 29.2C23 29.2 23.2 33.5 24.7 33.5C26.4 33.5 27.5 30.6 28.1 27.6C28.9 23.6 30 21.1 30 17.8C30 13.7 26.8 10.5 22 10.5Z"
        stroke={stroke}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 16.3C18.5 14.9 20.1 14.1 22 14.1"
        stroke={accent}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="26.5" cy="14.5" r="1.4" fill="#B69A76" />
    </svg>
  );
}
