export default function AppRoutes(){
    return (
        <>
            <Routes>
                    <Route index element={<Login />} />
                    <Route path="*" element={<NotFound />} />
            </Routes>
        <>



        )




 }