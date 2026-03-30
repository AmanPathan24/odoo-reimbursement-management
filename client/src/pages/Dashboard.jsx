import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../App';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { userRole } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const isEmployee = userRole === 'employee';

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const endpoint = isEmployee ? '/api/expenses?author=self' : '/api/expenses?status=pending';
        // Mocking behavior if API fails since backend list endpoints may not exist yet
        try {
          const res = await axios.get(endpoint);
          setExpenses(res.data?.data || []);
        } catch (err) {
          console.warn('API endpoint not found, using empty state mockup', err);
          setExpenses([]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchExpenses();
  }, [isEmployee]);

  return (
    <div className="flex flex-col gap-[24px] max-w-4xl mx-auto mt-[16px]">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-[28px] font-semibold mb-[8px]">Dashboard</h1>
          <p className="text-[16px] text-muted-foreground">
            {isEmployee ? 'Manage your reimbursement requests' : 'Action Required: Your Manager Inbox'}
          </p>
        </div>
        {isEmployee && (
          <Button className="bg-primary" onClick={() => navigate('/expenses/new')}>
            New Expense
          </Button>
        )}
      </div>

      <div className="grid gap-[16px] mt-[16px]">
        {loading ? (
          [1, 2, 3].map((n) => <Skeleton key={n} className="h-32 w-full rounded-xl" />)
        ) : expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-[48px] text-center border rounded-xl border-dashed">
            <h2 className="text-[20px] font-semibold mb-[8px]">You're all caught up!</h2>
            <p className="text-[16px] text-muted-foreground">No pending approvals.</p>
          </div>
        ) : (
          expenses.map((expense) => (
            <Card key={expense.id} className="bg-secondary p-[16px] hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate(`/expenses/${expense.id}`)}>
              <CardHeader className="p-0 mb-[16px] flex flex-row justify-between items-start">
                <CardTitle className="text-[20px] font-semibold">
                  Expense #{expense.id.substring(0, 8)}
                </CardTitle>
                <Badge variant={isEmployee ? 'outline' : 'destructive'} className={!isEmployee ? "bg-destructive text-destructive-foreground" : ""}>
                  {expense.status || 'Pending'}
                </Badge>
              </CardHeader>
              <CardContent className="p-0">
                <div className="flex justify-between items-end">
                  <div className="space-y-[4px]">
                    <p className="text-[14px] font-medium">Author Context: {expense.authorId}</p>
                    <p className="text-[14px] text-muted-foreground truncate max-w-md">
                      {expense.ocrText || 'Receipt scanned automatically.'}
                    </p>
                  </div>
                  <div className="text-[20px] font-bold">
                    {expense.amount} {expense.currency}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
