import Sidebar from '../components/Sidebar'

function DashboardLayout({ children }) {
  return (
    <div className="flex bg-[#F4F7FA]">
      <Sidebar />

      <div className="flex-1 p-8">
        {children}
      </div>
    </div>
  )
}

export default DashboardLayout