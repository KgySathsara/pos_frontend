import React from 'react';
import { Trash2, Plus, Minus } from 'lucide-react';
import type { CartItem as CartItemType } from '../POS';

interface CartItemProps {
    item: CartItemType;
    onAdd: (id: number) => void;
    onRemove: (id: number) => void;
    onDelete: (id: number) => void;
}

export const CartItem: React.FC<CartItemProps> = ({ item, onAdd, onRemove, onDelete }) => {
    return (
        <div className="glass-panel p-3 rounded-xl flex items-center justify-between mb-3 animate-pop hover:bg-[rgba(255,255,255,0.05)] transition-colors">
            <div className="flex-1 overflow-hidden pr-2">
                <h4 className="font-medium text-white truncate">{item.name}</h4>
                <div className="text-sm text-[var(--pos-text-muted)] mt-1 flex items-center">
                    Rs. {parseFloat(item.price).toLocaleString()}
                </div>
            </div>
            
            <div className="flex flex-col items-end gap-2">
                <span className="font-bold text-[var(--pos-accent)]">
                    Rs. {(parseFloat(item.price) * item.cart_quantity).toLocaleString(undefined, {minimumFractionDigits: 2})}
                </span>
                
                <div className="flex items-center gap-2 bg-[rgba(0,0,0,0.2)] rounded-lg p-1 border border-[rgba(255,255,255,0.05)]">
                    <button 
                        onClick={() => item.cart_quantity > 1 ? onRemove(item.id) : onDelete(item.id)}
                        className="w-6 h-6 flex items-center justify-center rounded bg-[rgba(255,255,255,0.05)] hover:bg-[var(--pos-danger)] hover:text-white transition-colors text-[var(--pos-text-muted)]"
                    >
                        {item.cart_quantity > 1 ? <Minus size={14} /> : <Trash2 size={14} />}
                    </button>
                    
                    <span className="w-6 text-center text-sm font-semibold text-white">
                        {item.cart_quantity}
                    </span>
                    
                    <button 
                        onClick={() => onAdd(item.id)}
                        disabled={item.cart_quantity >= item.stock_quantity}
                        className="w-6 h-6 flex items-center justify-center rounded bg-[rgba(255,255,255,0.05)] hover:bg-[var(--pos-accent)] hover:text-white disabled:opacity-50 disabled:hover:bg-[rgba(255,255,255,0.05)] transition-colors text-[var(--pos-text-muted)]"
                    >
                        <Plus size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};
