import { ImageResponse } from 'next/og';

export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #15803d 0%, #166534 100%)',
          borderRadius: '7px',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <span
          style={{
            fontSize: '15px',
            fontWeight: 900,
            color: '#ffffff',
            letterSpacing: '-0.5px',
            fontFamily: 'sans-serif',
            marginTop: '-2px',
          }}
        >
          GG
        </span>
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '3px',
            display: 'flex',
          }}
        >
          <div style={{ flex: 1, backgroundColor: '#078930' }} />
          <div style={{ flex: 1, backgroundColor: '#FCDD09' }} />
          <div style={{ flex: 1, backgroundColor: '#DA121A' }} />
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
