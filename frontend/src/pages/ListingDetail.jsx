import { useParams } from 'react-router-dom';

function ListingDetail() {
  const { id } = useParams();
  return (
    <div>
      <h2>Listing Detail</h2>
      <p>Showing details for listing ID: {id}</p>
      <p>Full listing view coming in Phase 6D.</p>
    </div>
  );
}

export default ListingDetail;