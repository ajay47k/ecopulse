"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Plug, CheckCircle, Clock, AlertCircle } from "lucide-react"
import { useIntegrations } from "@/hooks/use-integrations"

export function IntegrationsManager() {
  const { data, loading, toggleIntegration } = useIntegrations()

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Connected Apps</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-eco-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const getStatusIcon = (integration: any) => {
    if (integration.status === "coming_soon") {
      return <Clock className="h-4 w-4 text-yellow-500" />
    }
    if (integration.connected) {
      return <CheckCircle className="h-4 w-4 text-green-500" />
    }
    return <AlertCircle className="h-4 w-4 text-gray-400" />
  }

  const getStatusBadge = (integration: any) => {
    if (integration.status === "coming_soon") {
      return <Badge variant="secondary">Coming Soon</Badge>
    }
    if (integration.connected) {
      return (
        <Badge variant="default" className="bg-green-500">
          Connected
        </Badge>
      )
    }
    return <Badge variant="outline">Available</Badge>
  }

  const categories = [...new Set(data.map((integration) => integration.category))]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plug className="h-5 w-5 text-eco-primary" />
          Connected Apps & Services
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {categories.map((category) => (
          <div key={category} className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground capitalize">{category}</h4>
            <div className="space-y-2">
              {data
                .filter((integration) => integration.category === category)
                .map((integration) => (
                  <div key={integration.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{integration.icon}</div>
                      <div>
                        <div className="font-medium text-sm flex items-center gap-2">
                          {integration.name}
                          {getStatusIcon(integration)}
                        </div>
                        <div className="text-xs text-muted-foreground">{integration.description}</div>
                        {integration.connected && integration.lastSync && (
                          <div className="text-xs text-green-600">
                            Last synced: {new Date(integration.lastSync).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {getStatusBadge(integration)}
                      {integration.status === "available" && (
                        <Switch
                          checked={integration.connected}
                          onCheckedChange={(checked) => toggleIntegration(integration.id, checked)}
                        />
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
