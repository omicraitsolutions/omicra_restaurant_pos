// Converts a File (from an <input type="file">) into a data URL so images
// can be stored directly in an img_url column with zero extra infra.
// Swap for a real Supabase Storage upload later if image sizes grow.
export function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}
