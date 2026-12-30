import type { NextApiRequest, NextApiResponse } from 'next';

/** TEMPORARY, only for a preview: says which address a redirect ended at */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
    res.status(200).json({ url: req.url });
}
