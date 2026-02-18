import { Storage } from '@google-cloud/storage';
import { Employee } from '@/lib/generateSignatureHtml';
export type { Employee };

const storage = new Storage();
const bucketName = process.env.GCS_BUCKET_NAME || 'signatures-storage';
const bucket = storage.bucket(bucketName);

// Helper to upload base64 image and return public URL
async function uploadBase64Image(base64Data: string, filename: string): Promise<string> {
    const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
        // If not base64, assume it's already a URL or invalid. Return as is.
        if (base64Data.startsWith('http')) return base64Data;
        throw new Error('Invalid base64 string');
    }

    const type = matches[1];
    const buffer = Buffer.from(matches[2], 'base64');
    const extension = type.split('/')[1];
    const fullFilename = `${filename}.${extension}`;
    const file = bucket.file(`images/${fullFilename}`);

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
        // Ignore if Uniform Bucket Level Access is enabled (bucket should be public via policy)
        console.warn('Could not make file public (might be using Uniform Bucket Access):', e);
    }

    return `https://storage.googleapis.com/${bucketName}/images/${fullFilename}`;
}

export async function saveEmployeeToGCS(employee: Employee): Promise<Employee> {
    const emp = { ...employee };

    // Upload Photo if base64
    if (emp.photo_url && emp.photo_url.startsWith('data:image')) {
        try {
            const photoUrl = await uploadBase64Image(emp.photo_url, `${emp.id}-photo`);
            emp.photo_url = photoUrl;
        } catch (error) {
            console.error('Error uploading photo:', error);
        }
    }

    // Upload Signature if base64
    if (emp.signature_url && emp.signature_url.startsWith('data:image')) {
        try {
            const sigUrl = await uploadBase64Image(emp.signature_url, `${emp.id}-signature`);
            emp.signature_url = sigUrl;
        } catch (error) {
            console.error('Error uploading signature:', error);
        }
    }

    // Save JSON
    const file = bucket.file(`employees/${emp.id}.json`);
    await file.save(JSON.stringify(emp, null, 2), {
        contentType: 'application/json',
        metadata: {
            cacheControl: 'no-cache',
        },
    });

    return emp;
}

export async function getEmployeesFromGCS(): Promise<Employee[]> {
    try {
        const [files] = await bucket.getFiles({ prefix: 'employees/' });
        const employees = await Promise.all(
            files.map(async (file) => {
                const [content] = await file.download();
                return JSON.parse(content.toString());
            })
        );
        return employees.sort((a, b) => a.name.localeCompare(b.name));
    } catch (error) {
        console.error('Error listing employees from GCS:', error);
        return [];
    }
}

export async function getEmployeeFromGCS(id: string): Promise<Employee | null> {
    try {
        const file = bucket.file(`employees/${id}.json`);
        const [exists] = await file.exists();
        if (!exists) return null;

        const [content] = await file.download();
        return JSON.parse(content.toString());
    } catch (error) {
        console.error(`Error getting employee ${id} from GCS:`, error);
        return null;
    }
}

export async function deleteEmployeeFromGCS(id: string): Promise<void> {
    try {
        // Delete JSON (ignore failure if not found)
        await bucket.file(`employees/${id}.json`).delete({ ignoreNotFound: true });

        // Delete images
        const [files] = await bucket.getFiles({ prefix: `images/${id}-` });
        if (files.length > 0) {
            await Promise.all(files.map(file => file.delete()));
        }
    } catch (error) {
        console.error(`Error deleting employee ${id} from GCS:`, error);
        throw error;
    }
}
