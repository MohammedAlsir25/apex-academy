import { ImageResponse } from 'next/og';

export const alt = 'Apex Academy — Project-Based Capstone Learning';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(135deg, #00153D 0%, #00205B 55%, #003087 100%)',
          color: '#FFFFFF',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <svg width="64" height="64" viewBox="0 0 60 60" fill="none">
            <path d="M6 17L17.5 6H54V26.5L41 39V17H6Z" fill="#F2A900" />
            <path d="M6 17L17.5 6L21 17H6Z" fill="#E49E00" />
            <path d="M6 19.5H19V39H41L28 54H6V19.5Z" fill="#F2A900" />
            <rect x="41" y="39" width="13" height="15" fill="#F2A900" />
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
            <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: '-0.02em' }}>
              APEX
            </span>
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: '0.32em',
                color: '#FFE264',
                marginTop: 4,
              }}
            >
              ACADEMY
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '940px' }}>
          <span
            style={{
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: '#F2A900',
            }}
          >
            14 Flagship Courses · 168 Scaffolded Lessons
          </span>
          <div style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.025em' }}>
            Build real capstones. Graduate with verified skills.
          </div>
          <div style={{ fontSize: 24, color: 'rgba(255,255,255,0.82)', lineHeight: 1.4 }}>
            Interactive Python, SQL, AI Prompt, Cybersecurity, Financial Modeling &amp; UI/UX sandboxes.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255,255,255,0.18)',
            paddingTop: '22px',
            fontSize: 18,
            color: '#FFE264',
            fontWeight: 600,
          }}
        >
          <span>Lessons 01–03 Free · Try Lesson 1 Without Sign-Up</span>
          <span>Verified Rubric Credentials</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
