import { useState, memo } from 'react';

export interface FileItem {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileItem[];
}

interface FileTreeItemProps {
  item: FileItem;
  level: number;
  onFileClick: (item: FileItem) => void;
  onFolderExpand?: (folderPath: string) => Promise<FileItem[]>;
}

// File type icons
const getFileIcon = (name: string) => {
  const ext = name.split('.').pop()?.toLowerCase();

  if (ext === 'ts' || ext === 'tsx') return '📘';
  if (ext === 'js' || ext === 'jsx') return '📒';
  if (ext === 'json') return '📋';
  if (ext === 'css') return '🎨';
  if (ext === 'md') return '📝';
  if (ext === 'c' || ext === 'cpp' || ext === 'h') return '⚙️';
  return '📄';
};

const FolderIcon = ({ open }: { open: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" style={{ marginRight: 6 }}>
    {open ? (
      <path d="M1.5 14h13l.5-.5v-9l-.5-.5H8.1l-.8-.8L7 3H1.5l-.5.5v10l.5.5zM2 4h4.7l.8.8.3.2H14v8H2V4z"/>
    ) : (
      <path d="M14.5 3H7.71l-.85-.85L6.51 2h-5l-.5.5v11l.5.5h13l.5-.5v-10L14.5 3zm-.51 8.49V13h-12V7h4.49l.35-.15.86-.86H14v5.5z"/>
    )}
  </svg>
);

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="currentColor"
    style={{
      marginRight: 2,
      transform: open ? 'rotate(90deg)' : 'rotate(0deg)',
      transition: 'transform 0.2s ease'
    }}
  >
    <path fillRule="evenodd" clipRule="evenodd" d="M10.072 8.024L5.715 3.667l.618-.62L11 7.716v.618L6.333 13l-.618-.619 4.357-4.357z"/>
  </svg>
);

export const FileTreeItem = memo(function FileTreeItem({
  item,
  level,
  onFileClick,
  onFolderExpand
}: FileTreeItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [children, setChildren] = useState<FileItem[] | undefined>(item.children);
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    if (item.type === 'folder') {
      const newExpandedState = !isExpanded;
      setIsExpanded(newExpandedState);

      // 如果展开且没有子项，且提供了 onFolderExpand，则加载子项
      if (newExpandedState && !children && onFolderExpand) {
        setIsLoading(true);
        try {
          const loadedChildren = await onFolderExpand(item.path);
          setChildren(loadedChildren);
        } catch (error) {
          console.error('Failed to load folder contents:', error);
        } finally {
          setIsLoading(false);
        }
      }
    } else {
      onFileClick(item);
    }
  };

  const paddingLeft = level * 8 + 8;

  return (
    <div>
      <div
        className="file-tree-item"
        onClick={handleClick}
        style={{ paddingLeft: `${paddingLeft}px` }}
      >
        {item.type === 'folder' && <ChevronIcon open={isExpanded} />}
        {item.type === 'folder' ? (
          <FolderIcon open={isExpanded} />
        ) : (
          <span style={{ marginRight: 6 }}>{getFileIcon(item.name)}</span>
        )}
        <span className="file-tree-item-name">
          {item.name}
          {isLoading && ' (加载中...)'}
        </span>
      </div>
      {item.type === 'folder' && isExpanded && children && (
        <div className="file-tree-children">
          {children.map((child, index) => (
            <FileTreeItem
              key={`${child.path}-${index}`}
              item={child}
              level={level + 1}
              onFileClick={onFileClick}
              onFolderExpand={onFolderExpand}
            />
          ))}
        </div>
      )}
    </div>
  );
});

export default FileTreeItem;
