import React from 'react';
import { Package } from 'lucide-react';
import type { Product } from '../POS';

interface ProductCardProps {
    product: Product;
    onAdd: (product: Product) => void;
    index: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAdd, index }) => {
    // Generate a random gradient color based on product id for visual variety
    const hue = (product.id * 37) % 360;
    
    return (
        <button 
            onClick={() => onAdd(product)}
            className="glass-panel rounded-2xl p-5 flex flex-col text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:border-[rgba(99,102,241,0.5)] group animate-slide-up relative overflow-hidden"
            style={{ animationDelay: `${index * 0.05}s` }}
        >
            {/* Ambient glow effect inside the card */}
            <div 
                className="absolute -top-10 -right-10 w-24 h-24 rounded-full opacity-20 blur-2xl group-hover:opacity-40 transition-opacity duration-300" 
                style={{ background: `hsl(${hue}, 70%, 60%)` }}
            />
            
            {product.image ? (
                <div className="w-full h-32 rounded-xl mb-4 overflow-hidden border border-[rgba(255,255,255,0.05)] bg-[rgba(0,0,0,0.2)]">
                    <img 
                        src={`http://localhost:8000/storage/${product.image}`} 
                        alt={product.name} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                </div>
            ) : (
                <div className="w-12 h-12 rounded-xl mb-4 flex items-center justify-center text-white/90 shadow-lg"
                     style={{ background: `linear-gradient(135deg, hsl(${hue}, 80%, 60%), hsl(${hue + 40}, 80%, 50%))` }}>
                    <Package size={24} />
                </div>
            )}
            
            <h3 className="font-semibold text-[var(--pos-text-main)] text-lg mb-1 group-hover:text-[var(--pos-accent)] transition-colors">
                {product.name}
            </h3>
            
            <div className="flex justify-between items-end mt-auto pt-4 w-full">
                <span className="text-xl font-bold text-white">Rs. {parseFloat(product.price).toLocaleString()}</span>
                <span className={`text-xs px-2 py-1 rounded-md bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.05)] ${product.stock_quantity > 0 ? 'text-[var(--pos-text-muted)]' : 'text-[var(--pos-danger)]'}`}>
                    {product.stock_quantity > 0 ? `${product.stock_quantity} left` : 'Out of Stock'}
                </span>
            </div>
        </button>
    );
};
