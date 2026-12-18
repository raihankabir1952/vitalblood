
// "use client";

// import { useEffect, useState } from "react";
// import { useSession } from "@/lib/auth-client";
// import StatCards from "@/components/dashboard/StatCards";

// const DashboardPage = () => {
//   const { data: session, isPending } = useSession();

//   const user = session?.user;
//   const role = (user?.role || "DONOR").toUpperCase();

//   const showStats = role === "ADMIN" || role === "VOLUNTEER";

//   const [requests, setRequests] = useState([]);
//   const [loadingRequests, setLoadingRequests] = useState(true);

//   useEffect(() => {
//     if (isPending || !user || role !== "DONOR") return;

//     const fetchMyRequests = async () => {
//       try {
//         const token = sessionStorage.getItem("accessToken");

//         if (!token) return;

//         const response = await fetch(
//           "http://localhost:5000/api/donations/my-requests",
//           {
//             headers: {
//               Authorization: `Bearer ${token}`,
//             },
//           }
//         );

//         const data = await response.json();

//         if (response.ok && data.success) {
//           setRequests(data.requests.slice(0, 3));
//         }
//       } catch (error) {
//         console.error("Failed to fetch donation requests:", error);
//       } finally {
//         setLoadingRequests(false);
//       }
//     };

//     fetchMyRequests();
//   }, [isPending, user, role]);

//   if (isPending) {
//     return <p className="p-6 text-gray-500">Loading dashboard...</p>;
//   }

//   const getStatusStyle = (status) => {
//     switch (status) {
//       case "PENDING":
//         return "bg-yellow-100 text-yellow-800";

//       case "INPROGRESS":
//         return "bg-blue-100 text-blue-800";

//       case "COMPLETED":
//         return "bg-green-100 text-green-800";

//       case "CANCELLED":
//         return "bg-red-100 text-red-800";

//       default:
//         return "bg-gray-100 text-gray-700";
//     }
//   };

//   return (
//     <div className="min-h-screen bg-[#F5F0E8] p-6 md:p-10">
//       {/* Welcome Section */}
//       <div className="mb-8">
//         <h1 className="text-3xl font-bold text-[#7F1D1D]">
//           Welcome, {user?.name || "Donor"}!
//         </h1>

//         <div className="mt-3 flex items-center gap-2">
//           <span className="text-sm font-medium text-gray-600">
//             Blood Group:
//           </span>

//           <span className="rounded-full bg-[#7F1D1D] px-3 py-1 text-sm font-semibold text-white">
//             {user?.bloodGroup || "Not Available"}
//           </span>
//         </div>

//         <p className="mt-2 text-gray-600">
//           Manage your blood donation activities from here.
//         </p>
//       </div>

//       {/* Donor's Recent Donation Requests */}
//       {role === "DONOR" &&
//         !loadingRequests &&
//         requests.length > 0 && (
//           <section className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
//             <div className="mb-5">
//               <h2 className="text-xl font-bold text-[#7F1D1D]">
//                 My Recent Donation Requests
//               </h2>

//               <p className="mt-1 text-sm text-gray-500">
//                 Your latest donation requests.
//               </p>
//             </div>

//             <div className="overflow-x-auto">
//               <table className="w-full min-w-[700px] text-left">
//                 <thead>
//                   <tr className="border-b border-gray-200 bg-[#F5F0E8] text-sm text-gray-700">
//                     <th className="px-4 py-3 font-semibold">
//                       Recipient
//                     </th>

//                     <th className="px-4 py-3 font-semibold">
//                       Blood Group
//                     </th>

//                     <th className="px-4 py-3 font-semibold">
//                       Location
//                     </th>

//                     <th className="px-4 py-3 font-semibold">
//                       Donation Date
//                     </th>

//                     <th className="px-4 py-3 font-semibold">
//                       Status
//                     </th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {requests.map((request) => (
//                     <tr
//                       key={request.id}
//                       className="border-b border-gray-100 text-sm text-gray-700 last:border-0 hover:bg-gray-50"
//                     >
//                       <td className="px-4 py-4 font-medium text-gray-900">
//                         {request.recipientName}
//                       </td>

//                       <td className="px-4 py-4">
//                         <span className="rounded-full bg-[#7F1D1D] px-3 py-1 text-xs font-semibold text-white">
//                           {request.bloodGroup}
//                         </span>
//                       </td>

//                       <td className="px-4 py-4">
//                         {request.recipientDistrict},{" "}
//                         {request.recipientUpazila}
//                       </td>

//                       <td className="px-4 py-4">
//                         {request.donationDate}
//                       </td>

//                       <td className="px-4 py-4">
//                         <span
//                           className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
//                             request.status
//                           )}`}
//                         >
//                           {request.status}
//                         </span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </section>
//         )}

//       {/* Admin and Volunteer see the platform statistics */}
//       {showStats && <StatCards />}
//     </div>
//   );
// };

// export default DashboardPage;


import DashboardContent from "./DashboardContent";


const DashboardPage = () => {
  return <DashboardContent />;
};

export default DashboardPage;
