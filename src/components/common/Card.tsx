import type { ReactNode } from 'react';

export interface CardProps {
  title?: string;
  subtitle?: string;
  badge?: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export const Card = ({
  title,
  subtitle,
  badge,
  action,
  footer,
  children,
  className = '',
}: CardProps) => {
  return (
    <div
      className={`bg-white rounded-2xl border border-[#E5E9F0] shadow-fintech transition-fintech min-w-0 ${className}`}
    >
      {(title || subtitle || action || badge) && (
                <div className="px-3.5 py-2.5 sm:px-5 sm:py-3.5 border-b border-[#F0F3F7] flex items-center justify-between flex-wrap gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {title && (
                            <h3 className="text-sm sm:text-base font-semibold text-[#101827] tracking-tight">
                              {title}
                            </h3>
                )}
                            {badge}
                          </div>
              {subtitle && (
                          <p className="text-xs text-[#5A6A80] mt-0.5">
                            {subtitle}
                          </p>
                        )}
                      </div>
                    </div>
                    {action && <div className="flex items-center gap-2 flex-wrap">{action}</div>}
                  </div>
      )}
                  <div className="p-3.5 sm:p-5 gc-card-body">{children}</div>
                  {footer && (
                      <div className="px-3.5 py-2.5 sm:px-5 sm:py-3 bg-[#FAFBFD] border-t border-[#F0F3F7] rounded-b-2xl text-xs text-[#5A6A80]">
                        {footer}
                      </div>
      )}
                    </div>
                  );
};
