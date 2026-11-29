import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#00205B',
          borderRadius: '36px',
        }}
      >
        <svg width="118" height="118" viewBox="0 0 60 60" fill="none">
          <path d="M6 17L17.5 6H54V26.5L41 39V17H6Z" fill="#F2A900" />
          <path d="M6 17L17.5 6L21 17H6Z" fill="#E49E00" />
          <path d="M6 19.5H19V39H41L28 54H6V19.5Z" fill="#F2A900" />
          <rect x="41" y="39" width="13" height="15" fill="#F2A900" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
