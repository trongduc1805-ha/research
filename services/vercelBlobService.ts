import { upload } from '@vercel/blob/client';

/**
 * Uploads a file to Vercel Blob storage.
 * 
 * NOTE: This function requires a Vercel API route on the backend to handle the upload process securely.
 * The API route should be located at `/api/upload` (or the path specified in `handleUploadUrl`).
 * 
 * You must create this file in your Vercel project's `api` directory (e.g., /api/upload.ts).
 * 
 * Example Vercel API route (`/api/upload.ts`):
 * --------------------------------------------
 * // This example uses Next.js App Router syntax.
 * import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
 * import { NextResponse } from 'next/server';
 * 
 * export async function POST(request: Request): Promise<NextResponse> {
 *   const body = (await request.json()) as HandleUploadBody;
 * 
 *   try {
 *     const jsonResponse = await handleUpload({
 *       body,
 *       request,
 *       onBeforeGenerateToken: async (pathname: string) => {
 *         // Here you can add your own logic to authorize uploads.
 *         // For example, check if the user is authenticated from request headers.
 *         return {
 *           allowedContentTypes: [
 *              'application/pdf', 
 *              'text/plain', 
 *              'image/jpeg', 
 *              'image/png', 
 *              'text/csv',
 *              'application/msword',
 *              'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
 *              'application/vnd.ms-excel',
 *              'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
 *            ],
 *           tokenPayload: JSON.stringify({
 *             // You can add any custom metadata here, which will be passed to `onUploadCompleted`.
 *             // e.g., userId: 'user-123'
 *           }),
 *         };
 *       },
 *       onUploadCompleted: async ({ blob, tokenPayload }) => {
 *         // This callback is called after the blob is uploaded.
 *         // You can use it to, for example, save the blob URL to your database.
 *         console.log('Blob upload completed!', blob, tokenPayload);
 *       },
 *     });
 * 
 *     return NextResponse.json(jsonResponse);
 *   } catch (error) {
 *     return NextResponse.json(
 *       { error: (error as Error).message },
 *       { status: 400 }, // The client side receives a 400 status code if something goes wrong
 *     );
 *   }
 * }
 * --------------------------------------------
 * 
 * Without this backend route, the upload will fail.
 * 
 * @param file The file to upload.
 * @returns The public URL of the uploaded file.
 */
export const uploadFile = async (file: File): Promise<string> => {
  // Construct an absolute URL for the upload handler. This is more robust in
  // sandboxed or unusual environments where relative URLs may not resolve correctly.
  // This will resolve to something like `https://your-app-domain.com/api/upload`.
  // Your server MUST be able to handle requests to this endpoint.
  const handleUploadUrl = new URL('/api/upload', window.location.origin).toString();

  try {
    const newBlob = await upload(file.name, file, {
      access: 'public',
      handleUploadUrl,
    });
    
    // The `newBlob` object contains the URL of the uploaded file.
    return newBlob.url;
  } catch (error) {
    console.error("Vercel Blob upload failed:", error);
    // Provide a more user-friendly error message.
    // In a real app, you might inspect the error object for more details.
    // The server-side route will return a JSON error object if something goes wrong.
    throw new Error(`Upload to Vercel Blob failed. Ensure the endpoint at ${handleUploadUrl} is configured correctly. Original error: ${(error as Error).message}`);
  }
};
