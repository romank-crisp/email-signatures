import { NextRequest, NextResponse } from 'next/server';
import { Storage } from '@google-cloud/storage';
import crypto from 'crypto';

const storage = new Storage();
const bucketName = process.env.GCS_BUCKET_NAME || 'signatures-storage';
const bucket = storage.bucket(bucketName);

export async function POST(req: NextRequest) {
    try {
        const body = await req.json(); // Expected: { image: base64String }
        const { image } = body;

        if (!image || !image.startsWith('data:image')) {
            return NextResponse.json({ error: 'Invalid image data' }, { status: 400 });
        }

        const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        if (!matches || matches.length !== 3) {
            return NextResponse.json({ error: 'Invalid base64 string' }, { status: 400 });
        }

        const type = matches[1];
        const buffer = Buffer.from(matches[2], 'base64');
        const extension = type.split('/')[1];
        const filename = `${crypto.randomUUID()}.${extension}`;
        const file = bucket.file(`images/${filename}`);

        await file.save(buffer, {
            contentType: type,
            metadata: {
                cacheControl: 'public, max-age=31536000',
            },
        });

        // Try to make public (if legacy ACLs supported)
        try {
            await file.makePublic();
        } catch (e) {
            console.warn('Could not make file public (might be using Uniform Bucket Access):', e);
        }

        const publicUrl = `https://storage.googleapis.com/${bucketName}/images/${filename}`;

        return NextResponse.json({ url: publicUrl });
    } catch (error) {
        console.error('Error uploading image:', error);
        return NextResponse.json({ error: 'Failed to upload image' }, { status: 500 });
    }
}
