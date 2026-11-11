import { describe, it, expect } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import "../i18n";
import { AuthProvider } from "../context";
import ProductCard from "../components/product/ProductCard";
import ProductModal from "../components/modals/ProductModal";

describe("Product Image Loading and Fallbacks", () => {
  const productWithImages = {
    id: "prod-1",
    title: "Vintage Camera",
    price: 150,
    images: [{ id: "img-1", url: "/uploads/camera.jpg", isPrimary: true }],
    primaryImage: "/uploads/camera.jpg",
  };

  const productWithoutImages = {
    id: "prod-2",
    title: "Book",
    price: 20,
    images: [],
    primaryImage: null,
  };

  it("renders product image when available in ProductCard", () => {
    render(<ProductCard product={productWithImages} />);
    const img = screen.getByRole("img", { name: /Vintage Camera/i });
    expect(img).not.toBeNull();
    expect(img.getAttribute("src")).toBe("/uploads/camera.jpg");
  });

  it("falls back gracefully when image fails to load in ProductCard", () => {
    render(<ProductCard product={productWithImages} />);
    const img = screen.getByRole("img", { name: /Vintage Camera/i });
    fireEvent.error(img);
    expect(screen.queryByRole("img", { name: /Vintage Camera/i })).toBeNull();
  });

  it("renders fallback tile when product has no images in ProductCard", () => {
    render(<ProductCard product={productWithoutImages} />);
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("renders product image in ProductModal", () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <ProductModal isOpen={true} product={productWithImages} onClose={() => {}} />
        </AuthProvider>
      </BrowserRouter>
    );
    const img = screen.getByRole("img", { name: /Vintage Camera/i });
    expect(img).not.toBeNull();
    expect(img.getAttribute("src")).toBe("/uploads/camera.jpg");
  });

  it("falls back gracefully in ProductModal when product has no images", () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <ProductModal isOpen={true} product={productWithoutImages} onClose={() => {}} />
        </AuthProvider>
      </BrowserRouter>
    );
    expect(screen.queryByRole("img", { name: /Book/i })).toBeNull();
  });
});
