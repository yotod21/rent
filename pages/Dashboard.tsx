import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Home, Car, Users, DollarSign } from 'lucide-react';
import { Card } from '../components/UI';
import { api } from '../services/mockApi';

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ElementType;
  trend?: string;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, trend, color }) => (
  <Card className="p-6 flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <h3 className="mt-2 text-3xl font-bold text-slate-900">{value}</h3>
      {trend && <p className={`mt-2 text-sm ${trend.startsWith('+') ? 'text-emerald-600' : 'text-red-600'}`}>{trend} from last month</p>}
    </div>
    <div className={`p-3 rounded-lg ${color} bg-opacity-10`}>
      <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
    </div>
  </Card>
);

export const Dashboard: React.FC = () => {
  const [stats, setStats] = React.useState({ houses: 0, cars: 0, tenants: 0, bookings: 0 });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [houses, cars, tenants, bookings] = await Promise.all([
          api.getHouses(),
          api.getCars(),
          api.getTenants(),
          api.getBookings()
        ]);
        setStats({
          houses: houses.length,
          cars: cars.length,
          tenants: tenants.length,
          bookings: bookings.length
        });
      } catch (error) {
        console.error("Failed to fetch dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const chartData = [
    { name: 'Jan', revenue: 4000 },
    { name: 'Feb', revenue: 3000 },
    { name: 'Mar', revenue: 2000 },
    { name: 'Apr', revenue: 2780 },
    { name: 'May', revenue: 1890 },
    { name: 'Jun', revenue: 2390 },
    { name: 'Jul', revenue: 3490 },
  ];

  if (loading) return <div className="p-10 text-center">Loading Dashboard...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500">Overview of your rental business.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Houses" value={stats.houses.toString()} icon={Home} trend="+2" color="text-indigo-600 bg-indigo-600" />
        <StatCard title="Total Cars" value={stats.cars.toString()} icon={Car} trend="+5" color="text-blue-600 bg-blue-600" />
        <StatCard title="Active Tenants" value={stats.tenants.toString()} icon={Users} trend="+12%" color="text-emerald-600 bg-emerald-600" />
        <StatCard title="Total Bookings" value={stats.bookings.toString()} icon={DollarSign} trend="+8%" color="text-amber-600 bg-amber-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Revenue Overview</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: 'transparent' }}
                />
                <Bar dataKey="revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Activity</h3>
          <div className="space-y-4">
             {[1, 2, 3, 4].map((i) => (
               <div key={i} className="flex items-center p-3 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100">
                 <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                   <Users size={18} />
                 </div>
                 <div className="ml-4">
                   <p className="text-sm font-medium text-slate-900">New booking confirmed</p>
                   <p className="text-xs text-slate-500">2 hours ago</p>
                 </div>
                 <div className="ml-auto text-sm font-medium text-indigo-600">
                   View
                 </div>
               </div>
             ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
