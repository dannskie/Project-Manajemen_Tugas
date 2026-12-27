import vercelHandler from '../dist/vercel.js';

export default async function handler(req, res) {
  const fn =
    typeof vercelHandler === 'function' ? vercelHandler : vercelHandler.default;
  return fn(req, res);
}