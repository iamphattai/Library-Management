import type { Key, ReactNode } from 'react';
import { cn } from '@/utils/cn';

const DEFAULT_COLUMN_GAP = '10px';
const ROW_BORDER_COLOR = '#F0F0F0';
const TABLE_RADIUS = '10px';

export interface TableColumn<T> {
  /** Cột được căn giữa cả header lẫn dữ liệu. */
  align?: 'left' | 'center' | 'right';
  /** Đặt true cho cột thao tác để luôn căn giữa tuyệt đối. */
  isAction?: boolean;
  /** Class tùy chỉnh cho ô header và cell của cột. */
  className?: string;
  /** Nội dung tiêu đề cột. */
  header: ReactNode;
  /** Khóa ổn định của cột, dùng đồng bộ cho header/body. */
  key: string;
  /** Độ rộng cố định của cột, ví dụ `160px` hoặc `20%`. */
  width?: string;
  /** Render giá trị của cột cho một hàng. */
  render: (row: T, rowIndex: number) => ReactNode;
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  getRowKey: (row: T, rowIndex: number) => Key;
  emptyMessage?: ReactNode;
  className?: string;
  tableClassName?: string;
  minWidth?: string;
  columnGap?: string;
  'aria-label'?: string;
}

function alignClass<T>(column: TableColumn<T>): string {
  if (column.isAction || column.align === 'center') return 'text-center';
  if (column.align === 'right') return 'text-right';
  return 'text-left';
}

/**
 * Bảng dữ liệu chuẩn BookHub theo Figma frame 04, 06, 08, 10:
 * - Header tối, chữ trắng in hoa, bo góc.
 * - Mỗi dòng là một ô độc lập nền trắng, viền nhạt, cách nhau một khoảng cố định.
 * - Cột khai báo `isAction` (THAO TÁC) luôn căn giữa tuyệt đối cả header lẫn dữ liệu.
 * - `colgroup` cố định độ rộng từng cột để không bị lệch khi dữ liệu thay đổi.
 */
export function Table<T>({
  columns,
  data,
  getRowKey,
  emptyMessage = 'Không có dữ liệu.',
  className,
  tableClassName,
  minWidth = '640px',
  columnGap = DEFAULT_COLUMN_GAP,
  'aria-label': ariaLabel,
}: TableProps<T>) {
  return (
    <div className={cn('overflow-x-auto', className)}>
      <table
        aria-label={ariaLabel}
        className={cn('w-full table-fixed border-separate text-left text-sm', tableClassName)}
        style={{ minWidth, borderSpacing: `0 ${columnGap}` }}
      >
        <colgroup>
          {columns.map((column) => (
            <col key={column.key} style={column.width ? { width: column.width } : undefined} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map((column, index) => {
              const isFirst = index === 0;
              const isLast = index === columns.length - 1;
              return (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    'bookhub-table-header px-4 py-2.5',
                    alignClass(column),
                    column.isAction ? 'text-center' : undefined,
                    column.className,
                  )}
                  style={{
                    borderRadius: `${isFirst ? TABLE_RADIUS : '0'} ${isLast ? TABLE_RADIUS : '0'} ${isLast ? TABLE_RADIUS : '0'} ${isFirst ? TABLE_RADIUS : '0'}`,
                  }}
                >
                  {column.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={Math.max(columns.length, 1)}
                className="bg-white px-4 py-10 text-center text-sm text-[#737373]"
                style={{ border: `1px solid ${ROW_BORDER_COLOR}`, borderRadius: TABLE_RADIUS }}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr key={getRowKey(row, rowIndex)} className="group">
                {columns.map((column, index) => {
                  const isFirst = index === 0;
                  const isLast = index === columns.length - 1;
                  return (
                    <td
                      key={column.key}
                      className={cn(
                        'bg-white px-4 py-3.5 align-middle transition-colors group-hover:bg-[#FAFAFA]',
                        alignClass(column),
                        column.className,
                      )}
                      style={{
                        borderTop: `1px solid ${ROW_BORDER_COLOR}`,
                        borderBottom: `1px solid ${ROW_BORDER_COLOR}`,
                        borderLeft: isFirst ? `1px solid ${ROW_BORDER_COLOR}` : undefined,
                        borderRight: isLast ? `1px solid ${ROW_BORDER_COLOR}` : undefined,
                      }}
                    >
                      {column.render(row, rowIndex)}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
