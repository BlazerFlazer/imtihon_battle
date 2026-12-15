import { toast } from 'sonner';

export async function copyText(text: string, done: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(done);
  } catch {
    toast.error('Nusxalab boʻlmadi. Matnni qoʻlda belgilang.');
  }
}
