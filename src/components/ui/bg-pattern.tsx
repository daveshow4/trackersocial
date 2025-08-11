import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Типы фоновых паттернов
 */
export type BGVariantType = 
  | 'dots' 
  | 'diagonal-stripes' 
  | 'grid' 
  | 'horizontal-lines' 
  | 'vertical-lines' 
  | 'checkerboard';

/**
 * Типы масок для затухания
 */
export type BGMaskType =
  | 'fade-center'
  | 'fade-edges'
  | 'fade-top'
  | 'fade-bottom'
  | 'fade-left'
  | 'fade-right'
  | 'fade-x'
  | 'fade-y'
  | 'none';

/**
 * Пропсы для компонента BGPattern
 */
export interface BGPatternProps extends React.ComponentProps<'div'> {
  /** Тип фонового паттерна */
  variant?: BGVariantType;
  /** Тип маски затухания */
  mask?: BGMaskType;
  /** Размер паттерна в пикселях */
  size?: number;
  /** Цвет паттерна */
  fill?: string;
}

/**
 * CSS классы для масок затухания
 */
const maskClasses: Record<BGMaskType, string> = {
  'fade-edges': '[mask-image:radial-gradient(ellipse_at_center,var(--background),transparent)]',
  'fade-center': '[mask-image:radial-gradient(ellipse_at_center,transparent,var(--background))]',
  'fade-top': '[mask-image:linear-gradient(to_bottom,transparent,var(--background))]',
  'fade-bottom': '[mask-image:linear-gradient(to_bottom,var(--background),transparent)]',
  'fade-left': '[mask-image:linear-gradient(to_right,transparent,var(--background))]',
  'fade-right': '[mask-image:linear-gradient(to_right,var(--background),transparent)]',
  'fade-x': '[mask-image:linear-gradient(to_right,transparent,var(--background),transparent)]',
  'fade-y': '[mask-image:linear-gradient(to_bottom,transparent,var(--background),transparent)]',
  'none': '',
};

/**
 * Генерирует CSS background-image для различных паттернов
 */
function getBgImage(variant: BGVariantType, fill: string, size: number): string {
  switch (variant) {
    case 'dots':
      return `radial-gradient(${fill} 1px, transparent 1px)`;
    case 'grid':
      return `linear-gradient(to right, ${fill} 1px, transparent 1px), linear-gradient(to bottom, ${fill} 1px, transparent 1px)`;
    case 'diagonal-stripes':
      return `repeating-linear-gradient(45deg, ${fill}, ${fill} 1px, transparent 1px, transparent ${size}px)`;
    case 'horizontal-lines':
      return `linear-gradient(to bottom, ${fill} 1px, transparent 1px)`;
    case 'vertical-lines':
      return `linear-gradient(to right, ${fill} 1px, transparent 1px)`;
    case 'checkerboard':
      return `linear-gradient(45deg, ${fill} 25%, transparent 25%), linear-gradient(-45deg, ${fill} 25%, transparent 25%), linear-gradient(45deg, transparent 75%, ${fill} 75%), linear-gradient(-45deg, transparent 75%, ${fill} 75%)`;
    default:
      return '';
  }
}

/**
 * Компонент BGPattern создает декоративные фоновые паттерны
 * 
 * @example
 * ```tsx
 * // Простой паттерн точек
 * <div className="relative h-64 w-64">
 *   <BGPattern variant="dots" size={24} fill="#3b82f6" />
 *   <div className="relative z-10 p-8">
 *     <h2>Content with dots background</h2>
 *   </div>
 * </div>
 * 
 * // Паттерн сетки с затуханием по краям
 * <div className="relative h-64 w-64">
 *   <BGPattern variant="grid" mask="fade-edges" size={32} fill="#64748b" />
 *   <div className="relative z-10 p-8">
 *     <h2>Content with grid background</h2>
 *   </div>
 * </div>
 * ```
 */
export const BGPattern = React.forwardRef<HTMLDivElement, BGPatternProps>(
  ({
    variant = 'grid',
    mask = 'none',
    size = 24,
    fill = '#252525',
    className,
    style,
    ...props
  }, ref) => {
    const bgSize = `${size}px ${size}px`;
    const backgroundImage = getBgImage(variant, fill, size);

    return (
      <div
        ref={ref}
        className={cn(
          'absolute inset-0 z-[-10] size-full',
          maskClasses[mask],
          className
        )}
        style={{
          backgroundImage,
          backgroundSize: bgSize,
          ...style,
        }}
        {...props}
      />
    );
  }
);

BGPattern.displayName = 'BGPattern';

/**
 * Предустановленные размеры паттернов
 */
export const BGPatternSizes = {
  sm: 16,
  md: 24,
  lg: 32,
  xl: 48,
} as const;

/**
 * Предустановленные цвета паттернов
 */
export const BGPatternColors = {
  primary: '#3b82f6',
  secondary: '#64748b',
  muted: '#94a3b8',
  accent: '#f59e0b',
  success: '#10b981',
  error: '#ef4444',
} as const;

/**
 * Демонстрационный компонент для показа всех вариантов паттернов
 */
export const BGPatternDemo = () => {
  const variants: BGVariantType[] = ['dots', 'grid', 'diagonal-stripes', 'horizontal-lines', 'vertical-lines', 'checkerboard'];
  const masks: BGMaskType[] = ['none', 'fade-center', 'fade-edges', 'fade-top', 'fade-bottom', 'fade-left', 'fade-right'];

  return (
    <div className="space-y-8 p-6">
      <h2 className="text-2xl font-bold">BGPattern Variants</h2>
      
      {/* Варианты паттернов */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Pattern Variants</h3>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {variants.map((variant) => (
            <div key={variant} className="relative flex aspect-video flex-col items-center justify-center rounded-2xl border-2">
              <BGPattern variant={variant} size={24} fill="#3b82f6" />
              <h4 className="text-lg font-medium capitalize">{variant}</h4>
              <p className="text-sm text-muted-foreground">Default size: 24px</p>
            </div>
          ))}
        </div>
      </div>

      {/* Маски затухания */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Mask Effects</h3>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {masks.map((mask) => (
            <div key={mask} className="relative flex aspect-video flex-col items-center justify-center rounded-2xl border-2">
              <BGPattern variant="dots" mask={mask} size={24} fill="#64748b" />
              <h4 className="text-lg font-medium capitalize">{mask}</h4>
              <p className="text-sm text-muted-foreground">With {mask} mask</p>
            </div>
          ))}
        </div>
      </div>

      {/* Размеры паттернов */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Pattern Sizes</h3>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {Object.entries(BGPatternSizes).map(([size, value]) => (
            <div key={size} className="relative flex aspect-video flex-col items-center justify-center rounded-2xl border-2">
              <BGPattern variant="grid" size={value} fill="#f59e0b" />
              <h4 className="text-lg font-medium capitalize">{size}</h4>
              <p className="text-sm text-muted-foreground">{value}px</p>
            </div>
          ))}
        </div>
      </div>

      {/* Цвета паттернов */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Pattern Colors</h3>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {Object.entries(BGPatternColors).map(([color, value]) => (
            <div key={color} className="relative flex aspect-video flex-col items-center justify-center rounded-2xl border-2">
              <BGPattern variant="dots" size={24} fill={value} />
              <h4 className="text-lg font-medium capitalize">{color}</h4>
              <p className="text-sm text-muted-foreground font-mono">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}; 