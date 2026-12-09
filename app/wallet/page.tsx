"use client"

import { ArrowLeft, ArrowUpRight, ArrowDownLeft, Plus, QrCode, Send, Wallet } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"

export default function WalletPage() {
  const { t } = useLanguage()
  const transactions = [
    {
      id: 1,
      type: "received",
      amount: "+125",
      description: "Payment from @buyer123",
      item: "iPhone 14 Pro",
      date: "2 hours ago",
      status: "completed",
    },
    {
      id: 2,
      type: "sent",
      amount: "-45",
      description: "Purchase from @seller456",
      item: "Nike Air Max",
      date: "1 day ago",
      status: "completed",
    },
    {
      id: 3,
      type: "received",
      amount: "+200",
      description: "Payment from @techbuyer",
      item: "MacBook Air",
      date: "2 days ago",
      status: "completed",
    },
    {
      id: 4,
      type: "sent",
      amount: "-30",
      description: "Purchase from @bookstore",
      item: "Programming Books",
      date: "3 days ago",
      status: "completed",
    },
  ]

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
          <div className="flex items-center gap-2"><h1 className="text-lg font-semibold">{t("myWallet")}</h1><LanguageSwitcher /></div>
          <Button variant="ghost" size="icon">
            <QrCode className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Balance Card */}
      <div className="p-4">
        <Card className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Wallet className="w-6 h-6" />
                <span className="text-lg font-medium">{t("piBalance")}</span>
              </div>
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-white font-bold">π</span>
              </div>
            </div>
            <div className="mb-6">
              <div className="text-3xl font-bold mb-1">1,250.75 π</div>
              <div className="text-white/80 text-sm">≈ $2,501.50 USD</div>
            </div>
            <div className="flex space-x-3">
              <Button variant="secondary" className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0">
                <Send className="w-4 h-4 mr-2" />
                Send
              </Button>
              <Button variant="secondary" className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0">
                <Plus className="w-4 h-4 mr-2" />
                Add Pi
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className="px-4 mb-6">
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600 mb-1">+485 π</div>
              <div className="text-sm text-muted-foreground">{t("earnedMonth")}</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600 mb-1">-235 π</div>
              <div className="text-sm text-muted-foreground">{t("spentMonth")}</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="px-4 mb-20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{t("recentTransactions")}</h2>
          <Button variant="ghost" size="sm">
            {t("viewAllTransactions")}
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            {transactions.map((transaction, index) => (
              <div key={transaction.id}>
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        transaction.type === "received" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                      }`}
                    >
                      {transaction.type === "received" ? (
                        <ArrowDownLeft className="w-5 h-5" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{transaction.type === "received" ? t("received") : t("sent")} · {transaction.description}</div>
                      <div className="text-xs text-muted-foreground">{transaction.item}</div>
                      <div className="text-xs text-muted-foreground">{transaction.date}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`font-semibold ${transaction.type === "received" ? "text-green-600" : "text-red-600"}`}
                    >
                      {transaction.amount} π
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {t("completed")}
                    </Badge>
                  </div>
                </div>
                {index < transactions.length - 1 && <Separator />}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Navigation Spacer */}
      <div className="h-20"></div>
    </div>
  )
}
