/**
 * WebSocket Reconnection Dialog
 * Shows when connection is having persistent issues
 */

import { AlertCircle, RefreshCw } from 'lucide-react';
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

interface ReconnectDialogProps {
  open: boolean;
  reconnectAttempts: number;
  onDismiss: () => void;
  onRetry: () => void;
}

export function ReconnectDialog({
  open,
  reconnectAttempts,
  onDismiss,
  onRetry,
}: ReconnectDialogProps) {
  const handleRefresh = () => {
    window.location.reload();
  };

  const { isDark } = useTheme();

  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => !isOpen && onDismiss()}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-red-500/10">
              <AlertCircle className="w-6 h-6 text-red-500" />
            </div>
            <AlertDialogTitle>Connection Issues</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="space-y-3 pt-4">
            <p>
              We're having trouble maintaining a stable connection to the server.
            </p>
            <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700">
              <p className="text-sm text-slate-300">
                <strong>Reconnection attempts:</strong> {reconnectAttempts}
              </p>
              <p className="text-sm text-slate-400 mt-1">
                We'll keep trying automatically, but you can also:
              </p>
            </div>
            <ul className="text-sm text-slate-400 space-y-1 list-disc list-inside">
              <li>Check your internet connection</li>
              <li>Try refreshing the page</li>
              <li>Wait a moment and try again</li>
            </ul>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel onClick={onDismiss}>
            Keep Waiting
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onRetry}
            className={isDark ? "bg-white text-black hover:bg-neutral-200" : "bg-neutral-900 text-white hover:bg-neutral-800"}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry Now
          </AlertDialogAction>
          <AlertDialogAction
            onClick={handleRefresh}
            className="bg-slate-600 hover:bg-slate-700"
          >
            Refresh Page
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}