
"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const API_URL = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/funding`;

// Format BDT amount
const formatAmount = (amount) => {
  return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
};

// Format funding date
const formatDate = (date) => {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Reusable funding table
const FundingTable = ({ fundings, emptyMessage }) => {
  if (!fundings.length) {
    return (
      <div className="py-10 text-center text-ink-muted">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] text-left">
        <thead>
          <tr className="border-b border-line bg-soft text-sm text-ink-soft">
            <th className="px-4 py-3 font-semibold">User Name</th>
            <th className="px-4 py-3 font-semibold">Email</th>
            <th className="px-4 py-3 font-semibold">Amount</th>
            <th className="px-4 py-3 font-semibold">Funding Date</th>
            <th className="px-4 py-3 font-semibold">Status</th>
          </tr>
        </thead>

        <tbody>
          {fundings.map((funding) => (
            <tr
              key={funding._id}
              className="border-b border-line-soft text-sm text-ink-soft last:border-0 hover:bg-inert"
            >
              <td className="px-4 py-4 font-medium text-ink">
                {funding.userName || "Unknown User"}
              </td>

              <td className="px-4 py-4">
                {funding.userEmail || "Not Available"}
              </td>

              <td className="px-4 py-4 font-semibold text-brand">
                {formatAmount(funding.amount)}
              </td>

              <td className="px-4 py-4">
                {formatDate(funding.createdAt)}
              </td>

              <td className="px-4 py-4">
                <span className="rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success">
                  {funding.paymentStatus}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const FundingPage = () => {
  const { data: session, isPending } = useSession();

  const [fundings, setFundings] = useState([]);
  const [myFundings, setMyFundings] = useState([]);

  const [totalFunds, setTotalFunds] = useState(0);
  const [myTotalFunds, setMyTotalFunds] = useState(0);

  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  const user = session?.user;
  const userId = user?.id;
  const isBlocked = (user?.status || "").toUpperCase() === "BLOCKED";

  // Fetch all funding records and personal history
  useEffect(() => {
    if (isPending) return;

    if (!userId) {
      return;
    }

    let isMounted = true;

    const fetchFundingData = async () => {
      try {
        const token = sessionStorage.getItem("accessToken");

        if (!token) {
          if (isMounted) {
            toast.error("Please login again.");
          }
          return;
        }

        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json().catch(() => null);

        if (!isMounted) return;

        // Expected auth/authorization failures: show one toast, no console error.
        if (response.status === 401 || response.status === 403) {
          toast.error(
            result?.message ||
              "You do not have permission to view funding data."
          );
          return;
        }

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.message || "Failed to load funding data."
          );
        }

        setFundings(result.data.allFundings || []);
        setMyFundings(result.data.myFundings || []);
        setTotalFunds(result.data.totalFunds || 0);
        setMyTotalFunds(result.data.myTotalFunds || 0);
      } catch (error) {
        if (!isMounted) return;
        console.error("Funding fetch error:", error);
        toast.error(error.message || "Failed to load funding data.");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchFundingData();

    return () => {
      isMounted = false;
    };
  }, [isPending, userId]);

  // Create Stripe Checkout Session

  const handleGiveFund = async (event) => {
    event.preventDefault();

    if (paying) return;
    if (isBlocked) return;

    const fundingAmount = Number(amount);

    if (!Number.isInteger(fundingAmount) || fundingAmount <= 0) {
      toast.error("Please enter a valid funding amount.");
      return;
    }

    // Minimum funding validation
    if (fundingAmount < 100) {
      toast("😂 ভাই, এত কম! Stripe-ও একটু সম্মান চায়!", {
        description: "Minimum funding amount is ৳100. ❤️",
        duration: 3000,
      });
      return;
    }

    const token = sessionStorage.getItem("accessToken");

    if (!token) {
      toast.error("Please login again.");
      return;
    }

    setPaying(true);
    let checkoutRedirectStarted = false;

    try {
      const response = await fetch(
        `${API_URL}/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: fundingAmount,
          }),
        }
      );

      const result = await response.json().catch(() => null);

      // Expected auth/authorization failures: show one toast, no console error.
      if (response.status === 401 || response.status === 403) {
        toast.error(
          result?.message ||
            "You do not have permission to start a funding payment."
        );
        return;
      }

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || "Failed to create checkout session."
        );
      }

      if (!result.url) {
        throw new Error("Stripe Checkout URL not found.");
      }

      // Redirect to Stripe Checkout
      checkoutRedirectStarted = true;
      window.location.href = result.url;
    } catch (error) {
      console.error("Funding payment error:", error);
      toast.error(error.message || "Payment initialization failed.");
    } finally {
      if (!checkoutRedirectStarted) {
        setPaying(false);
      }
    }
  };


  if (isPending || (userId && loading)) {
    return (
      <div className="min-h-screen bg-page p-6 md:p-10">
        <p className="text-ink-muted">Loading funding data...</p>
      </div>
    );
  }

  return (
    <>
      {paying && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-page/70 px-4 backdrop-blur-[1px]"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-3 rounded-xl border border-line bg-surface px-5 py-4 text-sm font-medium text-ink shadow-lg">
            <span
              className="h-5 w-5 animate-spin rounded-full border-2 border-brand/25 border-t-brand"
              aria-hidden="true"
            />
            Preparing secure payment...
          </div>
        </div>
      )}

      <div className="min-h-screen bg-page p-6 md:p-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-brand">
          Funding
        </h1>

        <p className="mt-2 text-ink-muted-strong">
          Support VitalBlood and help save lives.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="mb-8 grid gap-5 md:grid-cols-2">
        <div className="rounded-xl border border-brand/10 bg-surface p-6 shadow-sm">
          <p className="text-sm font-medium text-ink-muted">
            Total Funds
          </p>

          <h2 className="mt-2 text-3xl font-bold text-brand">
            {formatAmount(totalFunds)}
          </h2>

          <p className="mt-2 text-sm text-ink-muted">
            Total successful funding from all users.
          </p>
        </div>

        <div className="rounded-xl border border-brand/10 bg-surface p-6 shadow-sm">
          <p className="text-sm font-medium text-ink-muted">
            My Total Funds
          </p>

          <h2 className="mt-2 text-3xl font-bold text-success">
            {formatAmount(myTotalFunds)}
          </h2>

          <p className="mt-2 text-sm text-ink-muted">
            Your total successful funding.
          </p>
        </div>
      </div>

      {/* Give Fund */}
      <section className="mb-8 rounded-xl border border-line bg-surface p-5 shadow-sm md:p-6">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-brand">
            Give Fund
          </h2>

          <p className="mt-1 text-sm text-ink-muted">
            Enter an amount to support our organization.
          </p>
        </div>

        <form
          onSubmit={handleGiveFund}
          className="flex flex-col gap-4 sm:flex-row sm:items-end"
        >
          <div className="w-full sm:max-w-sm">
            <label
              htmlFor="fundingAmount"
              className="mb-2 block text-sm font-medium text-ink-soft"
            >
              Funding Amount (BDT)
            </label>

            <Input
              id="fundingAmount"
              type="number"
              min="1"
              step="1"
              placeholder="Enter amount"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              disabled={paying || isBlocked}
              required
            />
          </div>

          <Button
            type="submit"
            disabled={paying || !amount || isBlocked}
            className="bg-brand-fill text-white hover:bg-brand-fill-deep"
          >
            {paying ? (
              <span className="flex items-center gap-2">
                <span
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                  aria-hidden="true"
                />
                Preparing secure payment...
              </span>
            ) : (
              "Give Fund"
            )}
          </Button>
        </form>
      </section>

      {/* All Funding History */}
      <section className="mb-8 rounded-xl border border-line bg-surface p-5 shadow-sm md:p-6">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-brand">
            All Funding History
          </h2>

          <p className="mt-1 text-sm text-ink-muted">
            Successful funding records from all users.
          </p>
        </div>

        <FundingTable
          fundings={fundings}
          emptyMessage="No funding records found."
        />
      </section>

      {/* My Funding History */}
      <section className="rounded-xl border border-line bg-surface p-5 shadow-sm md:p-6">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-brand">
            My Funding History
          </h2>

          <p className="mt-1 text-sm text-ink-muted">
            Your personal funding records.
          </p>
        </div>

        <FundingTable
          fundings={myFundings}
          emptyMessage="You have not made any funding yet."
        />
      </section>
      </div>
    </>
  );
};

export default FundingPage;
