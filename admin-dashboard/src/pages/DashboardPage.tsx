import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowUpRight, Rocket, Users, FileText, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'

const stats = [
  {
    title: 'Active Campaigns',
    value: '12',
    description: '+3 from last month',
    icon: Rocket,
    trend: 'up',
  },
  {
    title: 'Total Clients',
    value: '48',
    description: '+8 new this month',
    icon: Users,
    trend: 'up',
  },
  {
    title: 'Blueprints',
    value: '6',
    description: '2 recently updated',
    icon: FileText,
    trend: 'neutral',
  },
  {
    title: 'Conversion Rate',
    value: '24.8%',
    description: '+2.4% from last month',
    icon: TrendingUp,
    trend: 'up',
  },
]

const recentActivity = [
  {
    id: 1,
    type: 'campaign',
    title: 'Spring Sale Campaign launched',
    time: '2 hours ago',
    status: 'success',
  },
  {
    id: 2,
    type: 'client',
    title: 'New client onboarded: Acme Corp',
    time: '4 hours ago',
    status: 'info',
  },
  {
    id: 3,
    type: 'blueprint',
    title: 'Email Blueprint v2.0 updated',
    time: '1 day ago',
    status: 'info',
  },
  {
    id: 4,
    type: 'campaign',
    title: 'Holiday Campaign completed',
    time: '2 days ago',
    status: 'success',
  },
]

export function DashboardPage() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's an overview of your CRM activity.
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild>
            <Link to="/campaigns/new">
              <Rocket className="mr-2 h-4 w-4" />
              New Campaign
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/clients/onboard">
              <Users className="mr-2 h-4 w-4" />
              Add Client
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className={`text-xs ${
                stat.trend === 'up' ? 'text-success-500' : 'text-muted-foreground'
              }`}>
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        {/* Recent Activity */}
        <Card className="col-span-full lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Your latest CRM activities and updates
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center gap-4">
                  <div className={`h-2 w-2 rounded-full ${
                    activity.status === 'success' ? 'bg-success-500' : 'bg-primary'
                  }`} />
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {activity.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="col-span-full lg:col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks and shortcuts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button className="w-full justify-between" variant="outline" asChild>
              <Link to="/campaigns">
                View All Campaigns
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button className="w-full justify-between" variant="outline" asChild>
              <Link to="/blueprints">
                Manage Blueprints
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button className="w-full justify-between" variant="outline" asChild>
              <Link to="/analytics">
                View Analytics
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button className="w-full justify-between" variant="outline" asChild>
              <Link to="/settings">
                Account Settings
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}