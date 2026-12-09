"use client"

import { ArrowLeft, Heart, Share, MessageCircle, Shield } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"

export default function ProductPage({ params }: { params: { id: string } }) {
  const { t } = useLanguage()
  const product = {
    id: params.id,
    title: "iPhone 14 Pro - 256GB Space Black",
    price: "850",
    originalPrice: "950",
    images: [
      "/placeholder.svg?height=400&width=400",
      "/placeholder.svg?height=400&width=400",
      "/placeholder.svg?height=400&width=400",
    ],
    seller: {
      name: "TechDealer",
      avatar: "/placeholder.svg?height=40&width=40",
      rating: 4.8,
      sales: 127,
    },
    description:
      "Excellent condition iPhone 14 Pro with 256GB storage. Includes original box, charger, and screen protector already applied. Battery health at 95%. No scratches or damage.",
    condition: "Like New",
    category: "Electronics",
    location: "New York, NY",
    postedDate: "2 days ago",
    specifications: [
      "Storage: 256GB",
      "Color: Space Black",
      "Condition: Like New",
      "Battery Health: 95%",
      "Includes: Box, Charger, Case",
    ],
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background border-b px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-2"><LanguageSwitcher /><div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon">
              <Share className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon">
              <Heart className="w-5 h-5" />
            </Button>
          </div></div>
        </div>
      </header>

      {/* Product Images */}
      <div className="relative">
        <div className="aspect-square relative">
          <Image src={product.images[0] || "/placeholder.svg"} alt={product.title} fill className="object-cover" />
          <Badge className="absolute top-4 right-4 bg-green-500 text-white">
            {(
              ((Number.parseFloat(product.originalPrice) - Number.parseFloat(product.price)) /
                Number.parseFloat(product.originalPrice)) *
              100
            ).toFixed(0)}
            % OFF
          </Badge>
        </div>
        <div className="flex space-x-2 p-4 overflow-x-auto">
          {product.images.map((image, index) => (
            <div
              key={index}
              className="w-16 h-16 relative flex-shrink-0 rounded-lg overflow-hidden border-2 border-primary"
            >
              <Image src={image || "/placeholder.svg"} alt={`Product ${index + 1}`} fill className="object-cover" />
            </div>
          ))}
        </div>
      </div>

      {/* Product Info */}
      <div className="px-4 py-4 space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-primary">{product.price} π</span>
              <span className="text-lg text-muted-foreground line-through">{product.originalPrice} π</span>
            </div>
            <Badge variant="secondary">{product.condition}</Badge>
          </div>
          <h1 className="text-xl font-semibold mb-2">{product.title}</h1>
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <span>{product.category}</span>
            <span>•</span>
            <span>{product.location}</span>
            <span>•</span>
            <span>{product.postedDate}</span>
          </div>
        </div>

        {/* Seller Info */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarImage src={product.seller.avatar || "/placeholder.svg"} />
                  <AvatarFallback>TD</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium">{product.seller.name}</h3>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <span>⭐ {product.seller.rating}</span>
                    <span>•</span>
                    <span>{product.seller.sales} sales</span>
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm">
                <MessageCircle className="w-4 h-4 mr-1" />
                Chat
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Description */}
        <div>
          <h3 className="font-semibold mb-2">{t("productDescription")}</h3>
          <p className="text-muted-foreground leading-relaxed">{product.description}</p>
        </div>

        {/* Specifications */}
        <div>
          <h3 className="font-semibold mb-2">{t("specifications")}</h3>
          <div className="space-y-2">
            {product.specifications.map((spec, index) => (
              <div key={index} className="flex items-center space-x-2 text-sm">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span>{spec}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Safety Info */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900 mb-1">{t("safeTrading")}</h4>
                <p className="text-sm text-blue-700">
                  {t("safeTradingText")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-4">
        <div className="flex space-x-3">
          <Button variant="outline" className="flex-1 bg-transparent">
            <MessageCircle className="w-4 h-4 mr-2" />
            {t("chatSeller")}
          </Button>
          <Button className="flex-1 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600">
            {t("buyNow")} - {product.price} π
          </Button>
        </div>
      </div>

      <div className="h-20"></div>
    </div>
  )
}
