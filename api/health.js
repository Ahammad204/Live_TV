export const config = { runtime: 'nodejs18.x' };

export default function handler() {
  return new Response(
    JSON.stringify({ status: 'ok', uptime: process.uptime(), region: process.env.VERCEL_REGION }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    }
  );
}
