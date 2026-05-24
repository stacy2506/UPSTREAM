/**
 * WebSocket Connection Error Dialog
 * Shows when initial connection to WebSocket fails
 */

import { AlertCircle, RefreshCw, Wifi } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog';

interface ConnectionErrorDialogProps {
  open: boolean;
  error: string | null;
  onDismiss: () => void;
  onRetry: () => void;
}

export function ConnectionErrorDialog({
  open,
  error,
  onDismiss,
  onRetry,
}: ConnectionErrorDialogProps) {
  const { isDark } = useTheme();

  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => !isOpen && onDismiss()}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-red-500/10">
              <AlertCircle className="w-6 h-6 text-red-500" />
            </div>
            <AlertDialogTitle>Connection Failed</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="space-y-3 pt-4">
            <p>
              Unable to connect to the chat server. Real-time messaging won't work until connected.
            </p>
            {error && (
              <div className={`p-3 rounded-lg border ${
                isDark 
                  ? 'bg-slate-800/50 border-slate-700' 
                  : 'bg-slate-100 border-slate-200'
              }`}>
                <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                  <strong>Error:</strong> {error}
                </p>
              </div>
            )}
            <ul className={`text-sm space-y-1 list-disc list-inside ${
              isDark ? 'text-slate-400' : 'text-slate-600'
            }`}>
              <li>Check your internet connection</li>
              <li>Make sure you're logged in</li>
              <li>Try refreshing the page</li>
              <li>Contact support if the issue persists</li>
            </ul>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel onClick={onDismiss}>
            Continue Offline
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onRetry}
            className={isDark ? "bg-white text-black hover:bg-neutral-200" : "bg-neutral-900 text-white hover:bg-neutral-800"}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry Connection
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
