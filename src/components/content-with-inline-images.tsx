import { memo } from 'react';
import { ImageAttachment } from '../types/paste';
import { ImageWithFallback } from './figma/ImageWithFallback';
import MarkdownContent from './markdown-content';

interface ContentWithInlineImagesProps {
  content: string;
  imageAttachments?: ImageAttachment[];
  isDark: boolean;
}

// Memoize the component for better performance
const ContentWithInlineImages = memo(({ 
  content, 
  imageAttachments,
  isDark 
}: ContentWithInlineImagesProps) => {
  if (!imageAttachments || imageAttachments.length === 0) {
    return <MarkdownContent content={content} />;
  }

  // Split content by [img:label] tags
  const imageTagRegex = /\[img:([^\]]+)\]/g;
  const parts: Array<{ type: 'text' | 'image'; content: string }> = [];
  let lastIndex = 0;
  let match;

  while ((match = imageTagRegex.exec(content)) !== null) {
    // Add text before the tag
    if (match.index > lastIndex) {
      parts.push({
        type: 'text',
        content: content.substring(lastIndex, match.index),
      });
    }

    // Add image tag
    parts.push({
      type: 'image',
      content: match[1], // The label
    });

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < content.length) {
    parts.push({
      type: 'text',
      content: content.substring(lastIndex),
    });
  }

  // If no tags found, just render as markdown
  if (parts.length === 0) {
    return <MarkdownContent content={content} />;
  }

  return (
    <div className="space-y-4">
      {parts.map((part, index) => {
        if (part.type === 'text') {
          return (
            <div key={index}>
              <MarkdownContent content={part.content} />
            </div>
          );
        } else {
          // Find the image with matching label
          const image = imageAttachments.find(
            (img) => img.label.toLowerCase() === part.content.toLowerCase()
          );

          if (!image) {
            // If image not found, show placeholder
            return (
              <div
                key={index}
                className={`p-4 border-2 border-dashed rounded-lg text-sm transition-colors duration-500 ${
                  isDark
                    ? 'border-gray-700 bg-gray-900 text-gray-500'
                    : 'border-gray-300 bg-gray-50 text-gray-600'
                }`}
              >
                [Image not found: {part.content}]
              </div>
            );
          }

          return (
            <div
              key={index}
              className={`rounded-xl overflow-hidden border transition-colors duration-500 ${
                isDark ? 'border-gray-700 bg-gray-900' : 'border-gray-200 bg-gray-50'
              }`}
            >
              <ImageWithFallback
                src={image.url}
                alt={image.label}
                className="w-full h-auto max-h-96 object-contain cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => window.open(image.url, '_blank')}
              />
              <div
                className={`px-3 py-2 text-sm transition-colors duration-500 ${
                  isDark ? 'text-gray-400 bg-gray-950' : 'text-gray-600 bg-white'
                }`}
              >
                📎 {image.label}
              </div>
            </div>
          );
        }
      })}
    </div>
  );
});

ContentWithInlineImages.displayName = 'ContentWithInlineImages';

export default ContentWithInlineImages;